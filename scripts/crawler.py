#!/usr/bin/python3
"""1point3acres interview-experience crawler (runs on Yong's Mac).

Systematic, safe, full crawl -- design:
- DATE-BOUNDED scan, not fixed page count. The list is ordered by POST
  date (created desc), so we keep paging until a whole page's newest
  CREATED date is older than --since (with an out-of-order guard). That
  guarantees full coverage of the window. --max-pages is only a safety
  cap, never the coverage rule. After a complete run the watermark steps
  back toward --backfill-until in --backfill-step-days slices, so old
  history drains over days instead of one giant session.
- RESUMABLE + NO DUPLICATES. seen.json dedups by URL. A per-run fetch cap
  (--max-threads) only limits how many bodies one session grabs; anything
  not fetched stays unseen and is picked up by the next run, because the
  next run re-scans the same window (watermark only advances on a COMPLETE
  run: cutoff reached AND every candidate fetched). Empty-body threads are
  marked seen (they used to be retried forever); fetch errors are retried
  once, then marked seen.
- STEALTH. Real logged-in Chrome via `open` (GUI app, Keychain works, real
  cf_clearance cookie), normal UA, randomized human delays (7-12s between
  list pages, 10-18s between threads), random start jitter, one session per
  day, per-run fetch cap bounds session length. Abort (no guest-mode crawl)
  on Cloudflare challenge or not-logged-in.
- SCHEDULE. LaunchAgent runs it DAILY (small runs drain the backlog over
  days instead of one big weekly binge). State lives in ~/crawler/state.json
  (watermark = oldest date fully covered).

How it works (unchanged core):
- Copies his logged-in Chrome profile (Local State + Cookies) to a scratch
  dir, then launches Chrome as a real GUI app via `open` (headless, with a
  remote-debugging port) and drives it over CDP with Playwright.
- MUST launch Chrome via `open`: a Chrome process started as a daemon child
  (SSH / launchd) cannot reach the macOS Keychain, so it cannot decrypt the
  profile cookies and silently deletes them (2942 -> 0). A Chrome launched
  via `open` (LaunchServices, GUI app) can read the Keychain, so the session
  and the cf_clearance cookie survive and Cloudflare lets it through.
- MUST run in the macOS GUI session (a LaunchAgent in gui/501, or an
  interactive Terminal). Do NOT run from plain SSH. Trigger a manual run
  with: launchctl kickstart gui/501/com.yong.crawler-run
- The script itself must live OUTSIDE ~/Documents (macOS TCC blocks a
  daemon from reading files under ~/Documents). Keep it in ~/crawler/.

Usage:
  crawler.py --company all --since auto --max-pages 40 --max-threads 30
  crawler.py --company google --since 2026-11-11 --max-threads 10

Output: one dated JSON file per run under
  ~/Documents/Muse/interview-experiences/<YYYY-MM-DD_HHMMSS>.json
"""
import argparse
import hashlib
import json
import random
import re
import shutil
import sqlite3
import subprocess
import sys
import time
import urllib.request
from datetime import datetime, timedelta
from pathlib import Path
from urllib.parse import urljoin

BASE = "https://www.1point3acres.com"
FORUM_URL = BASE + "/bbs/forum-145-{page}.html"  # 海外面经
HOME = Path.home()
# NOTE (macOS TCC): a LaunchAgent daemon cannot READ files under ~/Documents
# (open() -> EPERM), though it can write there. So the script, the scratch
# profile copy, and the seen-file must live OUTSIDE Documents (~/crawler/).
# Only the output JSON goes to Documents (write-only for the crawler).
CRAWL_DIR = HOME / "crawler"
OUT_DIR = HOME / "Documents" / "Muse" / "interview-experiences"
PROFILE_SRC = HOME / "Library" / "Application Support" / "Google" / "Chrome"
PROFILE_RUN = CRAWL_DIR / "profile-run"
SEEN_FILE = CRAWL_DIR / "seen.json"
STATE_FILE = CRAWL_DIR / "state.json"
FAILED_FILE = CRAWL_DIR / "failed.json"
PENDING_FILE = CRAWL_DIR / "pending.json"
ERRORS_FILE = CRAWL_DIR / "errors.json"
CDP_PORT = 9226

CHROME_UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"
)

COMPANY_KEYWORDS = {
    "google": ["google", "谷歌", "狗家", "g家"],
    "openai": ["openai"],
    "anthropic": ["anthropic", "claude", "人类学"],
    "nvidia": ["nvidia", "英伟达", "nvda"],
    "meta": ["meta", "facebook", "脸书"],
    "apple": ["apple", "苹果", "果家"],
    "microsoft": ["microsoft", "微软", "msai"],
    "spacex": ["spacex", "space x", "星舰", "星链"],
    "amazon": ["amazon", "亚麻", "亚马逊", "亚麻家", "aws"],
    "airbnb": ["airbnb", "爱彼迎", "爱比迎", "abnb"],
    "uber": ["uber", "优步", "乌伯"],
    "pinterest": ["pinterest", "品趣", "pin家", "拼趣"],
    "snowflake": ["snowflake", "snowflakes", "雪花"],
    "databricks": ["databricks", "砖厂", "数据砖", "数据🧱", "🧱厂", "dbx"],
    "netflix": ["netflix", "网飞", "奈飞", "nflx"],
    "waymo": ["waymo", "微莫"],
    "agentic": ["agent", "agentic", "multi-agent", "multiagent", "智能体", "mcp", "tool use", "tool-use", "tool calling", "function calling", "function call", "langchain", "langgraph", "autogen", "crewai", "agent infra", "agentic ai", "agentic coding", "agent framework"],
}

PAGE_DELAY = 4      # seconds between page loads (be gentle)
THREAD_DELAY = 3    # seconds between thread fetches


def log(msg):
    print(f"[{datetime.now().strftime('%H:%M:%S')}] {msg}", flush=True)


def record_error(error_type, message, url=None, resolution=None):
    """Persist structured error records for Dashboard real-time monitoring and diagnosis."""
    try:
        data = {"total_errors": 0, "errors": []}
        if ERRORS_FILE.exists():
            try:
                data = json.loads(ERRORS_FILE.read_text(encoding="utf-8"))
            except Exception:
                pass
        item = {
            "id": hashlib.md5(f"{datetime.now().isoformat()}_{error_type}_{url or ''}".encode()).hexdigest()[:8],
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "type": error_type,
            "message": message,
            "url": url,
            "resolution": resolution or "系统将自动在下一次调度时重试",
        }
        data["total_errors"] = data.get("total_errors", 0) + 1
        data["last_error"] = item
        errors_list = data.setdefault("errors", [])
        errors_list.insert(0, item)
        data["errors"] = errors_list[:50]
        ERRORS_FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        log(f"  [Error Tracked] [{error_type}] {message}")
    except Exception as e:
        log(f"Failed to record structured error: {e}")


def human_delay(min_sec=8.0, max_sec=15.0, desc=""):
    """Randomized delay with jitter to mimic realistic human reading/browsing."""
    sec = round(random.uniform(min_sec, max_sec), 2)
    log(f"  [防封保护] 模拟正常浏览停顿 {sec}s{f' ({desc})' if desc else ''}...")
    time.sleep(sec)


def copy_profile():
    """Copy only the necessary Chrome session files and sanitize (ZERO Google/Gmail cookies)."""
    if PROFILE_RUN.exists():
        shutil.rmtree(PROFILE_RUN)
    (PROFILE_RUN / "Default").mkdir(parents=True)
    shutil.copy2(PROFILE_SRC / "Local State", PROFILE_RUN / "Local State")
    
    # Only copy Cookies DB; NEVER copy Preferences/Secure Preferences to avoid touching Google Sync / OAuth
    src_cookies = PROFILE_SRC / "Default" / "Cookies"
    if not src_cookies.exists():
        log("ERROR: source Chrome Cookies DB not found")
        return False
        
    dst_cookies = PROFILE_RUN / "Default" / "Cookies"
    shutil.copy2(src_cookies, dst_cookies)
    src_wal = PROFILE_SRC / "Default" / "Cookies-wal"
    if src_wal.exists():
        shutil.copy2(src_wal, PROFILE_RUN / "Default" / "Cookies-wal")
    
    # Purge all non-target cookies (Google, Gmail, YouTube, etc.) from the sandbox DB
    con = sqlite3.connect(str(dst_cookies))
    before = con.execute("SELECT COUNT(*) FROM cookies").fetchone()[0]
    con.execute(
        "DELETE FROM cookies WHERE host_key NOT LIKE '%1point3acres%' AND host_key NOT LIKE '%cloudflare%'"
    )
    con.commit()
    acres = con.execute(
        "SELECT COUNT(*) FROM cookies WHERE host_key LIKE ?",
        ("%1point3acres%",),
    ).fetchone()[0]
    after = con.execute("SELECT COUNT(*) FROM cookies").fetchone()[0]
    con.close()
    log(f"profile sanitized: {acres} 1point3acres cookies preserved. Purged {before - after} non-target cookies (including all Google/Gmail sessions).")
    if acres == 0:
        log("ERROR: copied profile has no usable 1point3acres session")
        record_error("COOKIE_EXPIRED", "1point3acres 会话已失效，未检测到有效登录 Cookie", resolution="请在主机 Chrome 中打开一亩三分地论坛并确认登录")
        return False
    return True


def launch_chrome_via_open():
    """Launch Chrome as a GUI app (so it can read the Keychain) with CDP."""
    subprocess.run(["pkill", "-f", "profile-run"], capture_output=True)
    time.sleep(1)
    subprocess.Popen([
        "open", "-n", "-a", "Google Chrome", "--args",
        f"--user-data-dir={PROFILE_RUN}",
        "--headless=new",
        f"--remote-debugging-port={CDP_PORT}",
        # Headless Chrome defaults to a "HeadlessChrome/..." UA, which
        # Cloudflare treats as a different browser from the one that earned
        # the cf_clearance cookie -> it re-challenges. Force a normal UA.
        f"--user-agent={CHROME_UA}",
        "--no-first-run",
        "--disable-dev-shm-usage",
        "--disable-sync",
        "--disable-background-networking",
        "--disable-component-update",
        "--disable-default-apps",
        "about:blank",
    ])
    for i in range(30):
        time.sleep(2)
        try:
            with urllib.request.urlopen(
                f"http://localhost:{CDP_PORT}/json/version", timeout=3
            ) as r:
                if r.status == 200:
                    log(f"chrome CDP up after {(i + 1) * 2}s")
                    return True
        except Exception:
            pass
    log("ERROR: chrome CDP port never came up")
    record_error("CDP_TIMEOUT", "Chrome CDP 端口 9226 启动超时", resolution="检查是否有残留 Chrome 进程并清理")
    return False


def match_company(title, companies):
    t = title.lower()
    for comp in companies:
        for kw in COMPANY_KEYWORDS[comp]:
            if kw.lower() in t:
                return comp
    return None


# --- forum-list time parsing (for the date-bounded stop rule) ---
# Discuz list rows show the post date under the title and the last-reply
# date in the last-post cell. We take the FIRST datetime in the row text as
# the creation date and the LAST as the last-reply time. If a row has no
# parseable time we treat it as recent (fail-safe: keep scanning).
TIME_PAT = re.compile(
    r"\d{4}-\d{1,2}-\d{1,2}\s+\d{1,2}:\d{2}"
    r"|\d{4}-\d{1,2}-\d{1,2}"
    r"|\d{1,2}-\d{1,2}\s+\d{1,2}:\d{2}"
    r"|今天\s*\d{1,2}:\d{2}"
    r"|昨天\s*\d{1,2}:\d{2}"
    r"|前天\s*\d{1,2}:\d{2}"
    r"|\d+\s*小时前"
    r"|\d+\s*分钟前"
    r"|刚刚"
)


def parse_forum_time(s, now):
    s = s.strip()
    m = re.match(r"(\d{4})-(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{2})", s)
    if m:
        return datetime(int(m.group(1)), int(m.group(2)), int(m.group(3)),
                        int(m.group(4)), int(m.group(5)))
    m = re.match(r"(\d{4})-(\d{1,2})-(\d{1,2})", s)
    if m:
        return datetime(int(m.group(1)), int(m.group(2)), int(m.group(3)))
    m = re.match(r"(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{2})", s)
    if m:
        return datetime(now.year, int(m.group(1)), int(m.group(2)),
                        int(m.group(3)), int(m.group(4)))
    m = re.match(r"(\d{1,2})-(\d{1,2})", s)
    if m:
        return datetime(now.year, int(m.group(1)), int(m.group(2)))
    m = re.match(r"今天\s*(\d{1,2}):(\d{2})", s)
    if m:
        return now.replace(hour=int(m.group(1)), minute=int(m.group(2)),
                           second=0, microsecond=0)
    m = re.match(r"昨天\s*(\d{1,2}):(\d{2})", s)
    if m:
        d = now - timedelta(days=1)
        return d.replace(hour=int(m.group(1)), minute=int(m.group(2)),
                         second=0, microsecond=0)
    m = re.match(r"前天\s*(\d{1,2}):(\d{2})", s)
    if m:
        d = now - timedelta(days=2)
        return d.replace(hour=int(m.group(1)), minute=int(m.group(2)),
                         second=0, microsecond=0)
    m = re.match(r"(\d+)\s*小时前", s)
    if m:
        return now - timedelta(hours=int(m.group(1)))
    m = re.match(r"(\d+)\s*分钟前", s)
    if m:
        return now - timedelta(minutes=int(m.group(1)))
    if s in ("刚刚", "刚才") or "秒前" in s:
        return now
    return None


def find_times(text, now):
    """All datetimes found in a row's text, in order (first=created,
    last=last-reply)."""
    out = []
    for m in TIME_PAT.finditer(text):
        try:
            dt = parse_forum_time(m.group(0), now)
        except ValueError:
            dt = None
        if dt is not None:
            out.append(dt)
    return out


def scrape_thread(page, url):
    """Fetch one thread page with 30s realistic human reading: pause, scroll down, pause, scroll up, pause."""
    page.goto(url, wait_until="domcontentloaded", timeout=60000)
    
    # 模拟真实工程师细致阅读 (约 30 秒/篇，上下平滑滚动):
    log(f"  [真人精读] 停顿扫读标题与题目约束 (~7s)...")
    page.wait_for_timeout(random.randint(6000, 8000))
    
    # 向下滚动看主体逻辑与解题思路
    log(f"  [真人滚轮] 向下平滑滚动查看详细内容...")
    page.mouse.wheel(0, random.randint(500, 800))
    page.wait_for_timeout(random.randint(10000, 13000))
    
    # 往回微滚 (模拟复核题意或关键输入输出)
    log(f"  [真人滚轮] 往回微滚复核题目细节...")
    page.mouse.wheel(0, -random.randint(200, 400))
    page.wait_for_timeout(random.randint(4000, 6000))
    
    # 滚到底部扫评论区
    log(f"  [真人滚轮] 滑到底部浏览讨论与回复...")
    page.mouse.wheel(0, random.randint(400, 700))
    page.wait_for_timeout(random.randint(5000, 7000))

    if "Just a moment" in page.title():
        log(f"  CF challenge on thread page, aborting: {url}")
        record_error("CF_CHALLENGE", f"帖子详情页触发 Cloudflare 验证拦截: {url}", url=url, resolution="触发反爬拦截，系统自动延迟下次抓取")
        return None
    title = ""
    try:
        title = page.locator("#thread_subject").inner_text(timeout=5000).strip()
    except Exception:
        try:
            title = page.locator("h1.ts").inner_text(timeout=3000).strip()
        except Exception:
            pass
    # first post body
    content = ""
    try:
        content = page.locator("#postlist .t_f").first.inner_text(timeout=5000)
    except Exception:
        content = ""
    # author + date from first post header
    # (1point3acres Discuz: author link is a.xi2; publish date is in a
    # <meta itemprop="datePublished" content="2026-11-7 18:49"> tag)
    author, date_raw = "", ""
    try:
        a = page.locator("#postlist .authi a.xi2").first.inner_text(timeout=3000)
        author = a.strip()
    except Exception:
        pass
    try:
        date_raw = page.locator(
            '#postlist .authi meta[itemprop="datePublished"]'
        ).first.get_attribute("content", timeout=3000) or ""
        date_raw = date_raw.strip()
    except Exception:
        pass
    if not date_raw:
        try:
            date_raw = page.locator(
                "#postlist .authi time span"
            ).first.get_attribute("title", timeout=3000) or ""
            date_raw = date_raw.strip()
        except Exception:
            pass
    return {
        "title": title,
        "url": url,
        "author": author,
        "date": date_raw,
        "content": content.strip(),
    }


def load_json(path, default):
    try:
        if path.exists():
            return json.loads(path.read_text())
    except Exception:
        pass
    return default


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--company", default="all",
                    help="google | openai | anthropic | nvidia | meta | apple | amazon | all")
    ap.add_argument("--pages", "--max-pages", dest="max_pages", type=int,
                    default=20,
                    help="safety cap on list pages scanned (default 20); "
                         "the real stop rule is the --since date")
    ap.add_argument("--max-threads", type=int, default=45,
                    help="max thread bodies fetched per run (default 45 with 30min session); leftovers roll to the next run")
    ap.add_argument("--max-minutes", type=int, default=30,
                    help="safety time cap in minutes per session (default 30 minutes human browsing session; halts cleanly when reached)")
    ap.add_argument("--since", default="auto",
                    help="YYYY-MM-DD or 'auto' (watermark in state.json; "
                         "falls back to 7 days ago when no state exists)")
    ap.add_argument("--jitter-minutes", type=int, default=0,
                    help="sleep a random 0..N minutes before starting, so "
                         "runs don't hit at the exact same minute daily")
    ap.add_argument("--backfill-until", default="2026-05-26",
                    help="YYYY-MM-DD: after a COMPLETE run, step the "
                         "watermark back toward this floor so runs drain "
                         "older history in slices (default 2026-05-26 for 6 months)")
    ap.add_argument("--backfill-step-days", type=int, default=10,
                    help="days to step the watermark back per complete run "
                         "(default 10 days per slice for safe human browsing)")
    ap.add_argument("--no-early-stop", action="store_true",
                    help="disable 3-empty-pages early stop rule when scanning deep history")
    args = ap.parse_args()

    now = datetime.now()
    if args.jitter_minutes > 0:
        js = round(random.uniform(0, args.jitter_minutes * 60), 1)
        log(f"[防封保护] 启动抖动，等待 {js}s 再开始...")
        time.sleep(js)
        now = datetime.now()

    # --- resolve the coverage cutoff ---
    state = load_json(STATE_FILE, {})
    if args.since == "auto":
        wm = state.get("watermark_since")
        if wm:
            since_str = wm
        else:
            since_str = (now - timedelta(days=7)).strftime("%Y-%m-%d")
            log(f"no watermark yet, defaulting since to {since_str}")
    else:
        since_str = args.since
    try:
        cutoff = datetime.strptime(since_str, "%Y-%m-%d")
    except ValueError:
        log(f"ERROR: bad --since date: {since_str}")
        sys.exit(2)
    log(f"coverage cutoff (since): {since_str}  (watermark: "
        f"{state.get('watermark_since', 'none')})")

    if args.company == "all":
        companies = ["google", "openai", "anthropic", "nvidia", "meta",
                     "apple", "amazon", "microsoft", "spacex",
                     "airbnb", "uber", "pinterest", "snowflake", "databricks", "netflix",
                     "waymo", "agentic"]
    else:
        companies = [c.strip().lower() for c in args.company.split(",") if c.strip()]

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    seen = set(load_json(SEEN_FILE, []))
    failed = load_json(FAILED_FILE, {})
    # Durable work queue: EVERY thread ever matched lives here until it is
    # fetched (or proven empty/dead). Nothing matched is ever silently
    # dropped. The queue is drained newest-first, up to the per-run cap.
    pending = load_json(PENDING_FILE, [])

    if not copy_profile():
        sys.exit(2)
    if not launch_chrome_via_open():
        sys.exit(3)

    from playwright.sync_api import sync_playwright

    posts = []
    logged_in = False
    browser = None
    reached_cutoff = False
    max_pages_hit = False
    sweep_done = False
    # Backfill done when the watermark has reached the floor: from then
    # on the run is a daily new-post sweep, and it may stop early (see
    # the 3-empty-pages rule below) instead of walking to the cutoff.
    backfill_done = bool(args.backfill_until) \
        and since_str <= args.backfill_until
    candidates = []  # (company, title, url, created_dt_or_None)
    run_records = {}  # url -> {company,title,url,created,status} this run
    try:
        with sync_playwright() as p:
            browser = p.chromium.connect_over_cdp(
                f"http://localhost:{CDP_PORT}")
            ctx = browser.contexts[0]
            page = ctx.new_page()
            # --- login / CF check on homepage ---
            page.goto(BASE + "/bbs/", wait_until="domcontentloaded",
                      timeout=60000)
            for _ in range(15):
                page.wait_for_timeout(2000)
                if "Just a moment" not in page.title():
                    break
            body = page.locator("body").inner_text()
            logged_in = False
            try:
                um = page.locator("#um, .vwmy, a[href*='space-uid'], a[href*='logging&action=logout']")
                if um.count() > 0:
                    logged_in = True
            except Exception:
                pass
            if not logged_in:
                logged_in = any(k in body for k in ["我的空间", "退出", "设置", "提醒", "消息", "vinous1983"])
            log(f"homepage title: {page.title()!r}  logged_in={logged_in}")
            if "Just a moment" in page.title():
                log("ERROR: still on Cloudflare challenge after 30s")
                record_error("CF_CHALLENGE", "首页访问被 Cloudflare Challenge 拦截超时", resolution="等待一段时间或在主机浏览器中访问通过验证")
                return
            if not logged_in:
                # Guest mode hides bodies: fetching would be wasted traffic
                # that still looks like a bot. Abort; the watermark does not
                # advance, so the next run retries the same window.
                log("ERROR: not logged in, aborting (refresh login in Chrome "
                    "first; nothing was fetched, watermark unchanged)")
                record_error("LOGIN_REQUIRED", "1point3acres 账号未登录，已自动安全休眠以防封号", resolution="请在主机 Chrome 中打开 1point3acres 并登录账号")
                return

            # --- scan forum list pages until the cutoff date ---
            # The list is ordered by POST date (created desc), NOT by
            # last-reply: created dates fall monotonically page after page
            # while last-reply times jump around (old megathreads keep
            # getting replies). So the stop signal is the page's newest
            # CREATED date. Guard: if a page's newest created is NEWER
            # than the previous page's (order assumption violated), do not
            # stop on that page.
            prev_newest_created = None
            pending_urls_pre = {p["url"] for p in pending}
            empty_pages = 0
            for pn in range(1, args.max_pages + 1):
                page.goto(FORUM_URL.format(page=pn),
                          wait_until="domcontentloaded", timeout=60000)
                page.wait_for_timeout(random.randint(1000, 2000))
                page.mouse.wheel(0, random.randint(300, 700))
                page.wait_for_timeout(random.randint(800, 1500))
                rows = page.locator("tbody[id^='normalthread_']").evaluate_all(
                    "els => els.map(tb => { const a = tb.querySelector('a.xst'); "
                    "return {t: a ? a.textContent.trim() : '', "
                    "href: a ? a.getAttribute('href') : '', "
                    "txt: tb.innerText || ''}; })"
                )
                if not rows:
                    # Fallback: old title-only extraction (no times -> treat
                    # every row as recent, scan on to max-pages).
                    links = page.locator("a.xst").evaluate_all(
                        "els => els.map(e => ({t: e.textContent.trim(), "
                        "href: e.getAttribute('href')}))"
                    )
                    rows = [{"t": l["t"], "href": l["href"], "txt": ""}
                            for l in links]
                    log(f"list page {pn}: {len(rows)} threads "
                        f"(fallback mode, no row times)")
                else:
                    log(f"list page {pn}: {len(rows)} threads")
                page_newest_reply = None
                page_newest_created = None
                page_had_time = False
                page_new = 0
                for i, r in enumerate(rows):
                    title = r["t"]
                    if not title or not r["href"]:
                        continue
                    # strip the title itself so a date inside it can't be
                    # mistaken for the row's post/last-reply date
                    txt = r["txt"].replace(title, "", 1) if r["txt"] else ""
                    times = find_times(txt, now) if txt else []
                    created = times[0] if times else None
                    last_reply = times[-1] if times else None
                    if created is not None:
                        page_had_time = True
                        if (page_newest_created is None
                                or created > page_newest_created):
                            page_newest_created = created
                    if last_reply is not None:
                        if (page_newest_reply is None
                                or last_reply > page_newest_reply):
                            page_newest_reply = last_reply
                    if i < 3 and times:
                        log(f"    row sample: created={created} "
                            f"last_reply={last_reply} | {title[:40]}")
                    comp = match_company(title, companies)
                    if not comp:
                        continue
                    url = urljoin(BASE + "/bbs/", r["href"])
                    if url in seen:
                        continue
                    candidates.append((comp, title, url, created))
                    if url not in pending_urls_pre:
                        page_new += 1
                if page_newest_created is not None:
                    log(f"  page {pn} newest created: {page_newest_created} "
                        f"(newest last-reply: {page_newest_reply})")
                out_of_order = (
                    prev_newest_created is not None
                    and page_newest_created is not None
                    and page_newest_created > prev_newest_created)
                if out_of_order:
                    log("  WARNING: list order assumption violated (newest "
                        "created newer than previous page); not stopping "
                        "on this page")
                if page_newest_created is not None:
                    prev_newest_created = page_newest_created
                if page_had_time and page_newest_created is not None \
                        and page_newest_created < cutoff and not out_of_order:
                    log(f"  reached cutoff {since_str} at page {pn}, "
                        f"stopping scan")
                    reached_cutoff = True
                    break
                # Daily-sweep early stop (only once the backfill is done):
                # new posts cluster at the top, so 3 straight pages with
                # nothing new means the rest is already fetched. Never
                # used during backfill -- deep pages there DO hold new
                # threads (e.g. a newly added company's old posts).
                if page_new == 0:
                    empty_pages += 1
                else:
                    empty_pages = 0
                if not args.no_early_stop and backfill_done and empty_pages >= 3:
                    log(f"  early stop: {empty_pages} pages with no new "
                        f"threads (daily sweep, backfill done)")
                    sweep_done = True
                    break
                if pn == args.max_pages:
                    max_pages_hit = True
                    log(f"  WARNING: hit max-pages cap ({args.max_pages}) "
                        f"before reaching cutoff; watermark will NOT advance")
                human_delay(1.5, 3.0, f"第 {pn} 页列表浏览完毕")
            log(f"matched {len(candidates)} new threads for {companies}")

            # --- record EVERYTHING in the durable queue (never drop) ---
            # New matches are appended to pending.json (dedup by URL).
            # The fetch loop drains the queue newest-first, up to the
            # per-run cap. A thread stays in the queue until it is
            # fetched, proven empty, or failed twice -- so nothing
            # matched is ever silently skipped.
            pending_urls = {p["url"] for p in pending}
            added = 0
            for comp, title, url, created in candidates:
                if url in pending_urls or url in seen:
                    continue
                rec = {
                    "company": comp,
                    "title": title,
                    "url": url,
                    "created": created.strftime("%Y-%m-%d %H:%M")
                               if created else "",
                    "first_seen": now.strftime("%Y-%m-%d %H:%M"),
                    "status": "queued",
                }
                pending.append(rec)
                pending_urls.add(url)
                run_records[url] = rec
                added += 1
            log(f"queued {added} new threads (queue now {len(pending)})")

            # newest first; unknown date goes first (fail-safe: fetch it
            # rather than risk skipping something new)
            pending.sort(key=lambda p: p.get("created") or "9999",
                         reverse=True)
            if args.company != "all":
                target_pending = [p for p in pending if p.get("company") in companies]
                rare_companies = {"openai", "anthropic", "spacex"}
                rares = [p for p in target_pending if p.get("company") in rare_companies]
                others = [p for p in target_pending if p.get("company") not in rare_companies]
                google_cap = 20 if "google" in companies else args.max_threads
                to_fetch = rares + others[:google_cap]
                to_fetch = to_fetch[: args.max_threads]
            else:
                to_fetch = pending[: args.max_threads]
            log(f"to fetch this run: {len(to_fetch)} "
                f"(cap {args.max_threads}, queue {len(pending)})")
            fetched = 0
            session_start = time.time()
            for item in to_fetch:
                elapsed_m = (time.time() - session_start) / 60.0
                if args.max_minutes and elapsed_m >= args.max_minutes:
                    log(f"[时间保护] 本次会话已运行 {elapsed_m:.1f} 分钟（达到 {args.max_minutes} 分钟上限），自动安全收尾退出结算...")
                    break
                comp, title, url = (item["company"], item["title"],
                                    item["url"])
                if url not in run_records:
                    run_records[url] = dict(item)
                log(f"fetching [{comp}] {title[:60]}")
                try:
                    post = scrape_thread(page, url)
                except Exception as e:
                    log(f"  error: {e}")
                    post = None
                if post and post["content"]:
                    post["company"] = comp
                    posts.append(post)
                    seen.add(url)
                    failed.pop(url, None)
                    pending[:] = [p for p in pending if p["url"] != url]
                    run_records[url]["status"] = "fetched"
                    fetched += 1
                elif post and not post["content"]:
                    # empty body while logged in = deleted/hidden post;
                    # mark seen so it is never retried
                    log("  empty body, marking seen (will not retry)")
                    seen.add(url)
                    failed.pop(url, None)
                    pending[:] = [p for p in pending if p["url"] != url]
                    run_records[url]["status"] = "empty"
                else:
                    n = failed.get(url, 0) + 1
                    failed[url] = n
                    if n >= 2:
                        log("  failed twice, marking seen")
                        seen.add(url)
                        failed.pop(url, None)
                        pending[:] = [p for p in pending if p["url"] != url]
                        run_records[url]["status"] = "failed"
                        record_error("THREAD_PERMANENT_FAIL", f"帖子连续 2 次抓取失败，已自动跳过: {url}", url=url, resolution="该帖子可能已被作者删除或仅限 VIP 查看")
                    else:
                        run_records[url]["status"] = "failed-retry"
                        record_error("THREAD_RETRY", f"帖子抓取暂未成功，已加入重试: {url}", url=url, resolution="系统将在下次调度时自动重试")
                human_delay(1.5, 3.0, "切换至下一篇面经")
    finally:
        if browser is not None:
            try:
                browser.close()
            except Exception:
                pass
        subprocess.run(["pkill", "-f", "profile-run"], capture_output=True)

    # --- save ---
    ts = datetime.now().strftime("%Y-%m-%d_%H%M%S")
    out_path = OUT_DIR / f"{ts}.json"
    # Complete when the scan reached the cutoff (or the daily sweep
    # stopped early after the backfill finished) AND the queue is fully
    # drained; otherwise the watermark stays put and the next run
    # re-scans the same window and keeps draining the queue.
    complete = (reached_cutoff or sweep_done) and len(pending) == 0 \
        and not max_pages_hit
    payload = {
        "crawled_at": datetime.now().isoformat(timespec="seconds"),
        "companies": companies,
        "since": since_str,
        "reached_cutoff": reached_cutoff,
        "early_stop": sweep_done,
        "logged_in": logged_in,
        "posts": posts,
        # Full audit trail for this run: every thread matched, with its
        # status (fetched / queued / empty / failed / failed-retry).
        "candidates": list(run_records.values()),
        "queue_size": len(pending),
    }
    out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2))
    SEEN_FILE.write_text(json.dumps(sorted(seen), ensure_ascii=False, indent=2))
    FAILED_FILE.write_text(json.dumps(failed, ensure_ascii=False, indent=2))
    PENDING_FILE.write_text(json.dumps(pending, ensure_ascii=False, indent=2))
    if complete:
        new_wm = since_str
        if args.backfill_until:
            try:
                bu = datetime.strptime(args.backfill_until, "%Y-%m-%d")
                cur = datetime.strptime(since_str, "%Y-%m-%d")
                if cur > bu:
                    nxt = max(bu, cur - timedelta(days=args.backfill_step_days))
                    new_wm = nxt.strftime("%Y-%m-%d")
                    log(f"backfill: stepping watermark back to {new_wm} "
                        f"(floor {args.backfill_until})")
            except ValueError:
                log(f"WARNING: bad --backfill-until date: "
                    f"{args.backfill_until}")
        state["watermark_since"] = new_wm
        log(f"run COMPLETE: watermark now {new_wm} "
            f"(window fully covered)")
    else:
        log("run INCOMPLETE (cap hit or cutoff not reached): watermark "
            f"unchanged at {state.get('watermark_since', 'none')}; "
            f"leftovers roll to the next run")
    state["last_run"] = datetime.now().isoformat(timespec="seconds")
    state["last_matched"] = len(candidates)
    state["last_fetched"] = len(posts)
    state["queue_size"] = len(pending)
    state["complete"] = complete
    hist = state.get("history", [])
    hist.append({
        "run": ts,
        "since": since_str,
        "matched": len(candidates),
        "fetched": len(posts),
        "queue": len(pending),
        "complete": complete,
    })
    state["history"] = hist[-10:]
    STATE_FILE.write_text(json.dumps(state, ensure_ascii=False, indent=2))
    # --- human-readable crawl record (visible in Finder) ---
    try:
        per_company = {}
        dmin = None
        dmax = None
        total = 0
        for f in sorted(OUT_DIR.glob("*.json")):
            try:
                dd = json.loads(f.read_text())
            except Exception:
                continue
            for p in dd.get("posts", []):
                total += 1
                c = p.get("company", "?")
                per_company[c] = per_company.get(c, 0) + 1
                ds = (p.get("date") or "")[:10]
                try:
                    dt = datetime.strptime(ds, "%Y-%m-%d")
                except ValueError:
                    continue
                if dmin is None or dt < dmin:
                    dmin = dt
                if dmax is None or dt > dmax:
                    dmax = dt
        lines = [
            "# 爬虫记录",
            "",
            f"更新时间：{datetime.now().strftime('%Y-%m-%d %H:%M')}",
            "",
            f"- 水位线：{state.get('watermark_since')}（下一趟从这天往回扫）",
            f"- 回填目标：{args.backfill_until or '未设'}；回填完后每天只扫新帖",
            f"- 队列：{len(pending)} 条待抓；已抓 URL：{len(seen)} 个；"
            f"抓取失败：{len(failed)} 个",
            f"- 已抓正文：共 {total} 篇（" +
            "、".join(f"{k} {v}" for k, v in sorted(per_company.items())) +
            "）",
            f"- 已抓帖子日期范围："
            f"{dmin.strftime('%Y-%m-%d') if dmin else '?'} 至 "
            f"{dmax.strftime('%Y-%m-%d') if dmax else '?'}",
            "",
            "## 最近几趟",
            "",
        ]
        for h in state.get("history", []):
            lines.append(
                f"- {h['run']}: since={h['since']} matched={h['matched']} "
                f"fetched={h['fetched']} queue={h['queue']} "
                f"complete={h['complete']}")
        lines += [
            "",
            "## 规则",
            "",
            "- 每天 06:30 一趟（启动抖动 0–45 分钟），每趟最多抓 30 篇正文。",
            "- 回填完后每天只扫新帖：连续 3 页没有新帖就停，不再往深处走。",
            "- 所有匹配到的帖子都进 pending.json 队列，抓完才出队；绝不静默跳过。",
        ]
        rec_path = Path("/Users/yong/Documents/Muse/crawler-record.md")
        rec_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
        log(f"record updated -> {rec_path}")
    except Exception as e:
        log(f"WARNING: could not write crawl record: {e}")
    log(f"saved {len(posts)} posts -> {out_path}")
    for post in posts:
        log(f"  - [{post['company']}] {post['title'][:70]} ({post['date']})")


if __name__ == "__main__":
    main()
