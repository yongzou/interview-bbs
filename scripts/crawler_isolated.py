#!/usr/bin/env python3
"""
1point3acres Interview Experience Crawler - 100% Isolated Architecture.
Guarantees ZERO interaction with your host Google Chrome or Google/Gmail accounts.

Key Features:
1. Runs inside Playwright's standalone Chromium instance.
2. Uses a completely isolated persistent profile: ~/crawler/isolated_session.
3. Completely decoupled from macOS Keychain and host Chrome directories.
4. Human reading simulation: ~30s per page with realistic up-and-down scrolling.
5. Max session duration: 30 minutes cap (--max-minutes 30).
6. Auto-ETL pipeline integration to update seed-experiences.json and stdio MCP.
"""

import os
import sys
import time
import json
import random
import urllib.parse
import subprocess
from pathlib import Path
from datetime import datetime, timedelta

HOME = Path.home()
CRAWLER_DIR = HOME / "crawler"
SESSION_DIR = CRAWLER_DIR / "isolated_session"
OUT_DIR = HOME / "Documents" / "Muse" / "interview-experiences"
STATE_FILE = CRAWLER_DIR / "state.json"
SEEN_FILE = CRAWLER_DIR / "seen.json"
PENDING_FILE = CRAWLER_DIR / "pending.json"
FAILED_FILE = CRAWLER_DIR / "failed.json"
WORKPLACE_DIR = HOME / "Workplace" / "interview-bbs"
BASE_URL = "https://www.1point3acres.com/bbs/"
FORUM_URL = "https://www.1point3acres.com/bbs/forum-145-{page}.html"

COMPANY_KEYWORDS = {
    "google": ["google", "谷歌", "goog"],
    "meta": ["meta", "facebook", "fb", "脸书"],
    "openai": ["openai", "chatgpt", "gpt"],
    "anthropic": ["anthropic", "claude"],
    "nvidia": ["nvidia", "英伟达", "nvda"],
    "apple": ["apple", "苹果"],
    "amazon": ["amazon", "亚麻", "aws"],
    "microsoft": ["microsoft", "微软", "msft"],
}


def log(msg):
    ts = datetime.now().strftime("%H:%M:%S")
    print(f"[{ts}] {msg}", flush=True)


def load_json(path, default):
    try:
        if path.exists():
            return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        pass
    return default


def save_json(path, data):
    try:
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    except Exception as e:
        log(f"Error saving {path}: {e}")


def match_company(title, target_companies):
    title_lower = title.lower()
    for comp in target_companies:
        for kw in COMPANY_KEYWORDS.get(comp, [comp]):
            if kw in title_lower:
                return comp
    return None


def scrape_thread(page, url):
    """Fetch one thread page with 30s realistic human reading: pause, scroll down, pause, scroll up, pause."""
    page.goto(url, wait_until="domcontentloaded", timeout=60000)

    if "Just a moment" in page.title():
        log(f"  [安全拦截] 遭遇 Cloudflare 验证，安全退出: {url}")
        return None

    # 1. 扫读标题与要求 (6~8s)
    log(f"  [真人精读] 扫读标题与基本要求 (~7s)...")
    page.wait_for_timeout(random.randint(6000, 8000))

    # 2. 向下滚动查看主体逻辑 (10~13s)
    log(f"  [真人滚轮] 向下平滑滚动查看题目与考点...")
    page.mouse.wheel(0, random.randint(500, 800))
    page.wait_for_timeout(random.randint(10000, 13000))

    # 3. 往回微滚复核细节 (4~6s)
    log(f"  [真人滚轮] 往回微滚复核题目输入输出与边界...")
    page.mouse.wheel(0, -random.randint(200, 400))
    page.wait_for_timeout(random.randint(4000, 6000))

    # 4. 滚到底部浏览讨论与回复 (5~7s)
    log(f"  [真人滚轮] 滑到底部浏览评论...")
    page.mouse.wheel(0, random.randint(400, 700))
    page.wait_for_timeout(random.randint(5000, 7000))

    title = ""
    try:
        title = page.locator("#thread_subject").inner_text(timeout=4000).strip()
    except Exception:
        try:
            title = page.locator("h1.ts").inner_text(timeout=3000).strip()
        except Exception:
            pass

    content = ""
    try:
        content = page.locator("#postlist .t_f").first.inner_text(timeout=4000).strip()
    except Exception:
        content = ""

    author, date_raw = "", ""
    try:
        author = page.locator("#postlist .authi a.xi2").first.inner_text(timeout=3000).strip()
    except Exception:
        pass
    try:
        date_raw = page.locator('#postlist .authi meta[itemprop="datePublished"]').first.get_attribute("content", timeout=3000) or ""
    except Exception:
        pass

    return {
        "title": title,
        "url": url,
        "author": author,
        "date": date_raw.strip(),
        "content": content,
    }


def main():
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--max-threads", type=int, default=15, help="Max threads to fetch")
    parser.add_argument("--max-pages", type=int, default=10, help="Max list pages to scan")
    parser.add_argument("--max-minutes", type=int, default=30, help="Max session minutes")
    parser.add_argument("--headless", action="store_true", default=True, help="Run headless")
    args = parser.parse_args()

    session_start = time.time()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    seen = set(load_json(SEEN_FILE, []))
    pending = load_json(PENDING_FILE, [])
    failed = load_json(FAILED_FILE, {})
    state = load_json(STATE_FILE, {})

    target_companies = ["google", "meta", "openai", "anthropic", "nvidia", "apple", "amazon"]

    log("=" * 60)
    log("启动 100% 物理隔离爬虫 (Playwright 独立 Chromium 内核)...")
    log("物理安全保证: 绝对不接触任何主 Chrome 目录，与 Google/Gmail 账号 1000% 隔离")
    log("=" * 60)

    from playwright.sync_api import sync_playwright

    posts = []
    fetched = 0

    with sync_playwright() as p:
        try:
            context = p.chromium.launch_persistent_context(
                user_data_dir=str(SESSION_DIR),
                headless=args.headless,
                viewport={"width": 1280, "height": 800},
                user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
            )
        except Exception as e:
            log(f"无法启动独立浏览器: {e}")
            return

        page = context.pages[0] if context.pages else context.new_page()

        # Check login status
        page.goto("https://www.1point3acres.com/bbs/forum-145-1.html", wait_until="domcontentloaded")
        cookies = context.cookies("https://www.1point3acres.com")
        cookie_names = [c["name"] for c in cookies]
        is_logged_in = any("auth" in name for name in cookie_names)

        if not is_logged_in:
            log("【提示】独立沙盒尚未登录一亩三分地账号。")
            log("请先运行 `python3 ~/crawler/login_helper.py` 完成一次安全登录。")
            context.close()
            return

        log("✅ 独立沙盒一亩三分地登录状态有效！开始执行巡航扫描...")

        # 1. Drain pending queue first
        pending_urls = [p["url"] for p in pending]
        log(f"当前待抓取队列: {len(pending)} 篇")

        # 2. Scan list pages for candidates
        candidates = []
        for pn in range(1, args.max_pages + 1):
            if (time.time() - session_start) / 60.0 >= args.max_minutes:
                log("会话达到时间上限，准备结算...")
                break
            log(f"扫描第 {pn} 页列表...")
            page.goto(FORUM_URL.format(page=pn), wait_until="domcontentloaded")
            page.wait_for_timeout(random.randint(1500, 2500))

            rows = page.locator("tbody[id^='normalthread_']").evaluate_all(
                "els => els.map(tb => { const a = tb.querySelector('a.xst'); "
                "return {t: a ? a.textContent.trim() : '', "
                "href: a ? a.getAttribute('href') : ''}; })"
            )
            for r in rows:
                title = r.get("t", "")
                href = r.get("href", "")
                if not title or not href:
                    continue
                comp = match_company(title, target_companies)
                if not comp:
                    continue
                url = urllib.parse.urljoin(BASE_URL, href)
                if url in seen or url in pending_urls:
                    continue
                candidates.append({"company": comp, "title": title, "url": url})
                pending.append({"company": comp, "title": title, "url": url})
                pending_urls.append(url)

        save_json(PENDING_FILE, pending)
        log(f"新增匹配到 {len(candidates)} 篇大厂面经进队列，当前队列总计: {len(pending)} 篇")

        # 3. Fetch thread bodies
        while pending and fetched < args.max_threads:
            if (time.time() - session_start) / 60.0 >= args.max_minutes:
                log(f"[会话保护] 运行已满 {args.max_minutes} 分钟，自动安全收尾退出...")
                break

            item = pending.pop(0)
            comp, title, url = item["company"], item["title"], item["url"]
            log(f"[{fetched + 1}/{args.max_threads}] 正在精读 [{comp.upper()}]: {title[:50]}...")

            post = None
            try:
                post = scrape_thread(page, url)
            except Exception as e:
                log(f"  抓取异常: {e}")

            if post and post.get("content"):
                post["company"] = comp
                posts.append(post)
                seen.add(url)
                fetched += 1
                log(f"  ✅ 成功获取正文 ({len(post['content'])} 字符)")
            elif post and not post.get("content"):
                log("  空帖子或已删除，标记已读跳过")
                seen.add(url)
            else:
                n = failed.get(url, 0) + 1
                failed[url] = n
                if n >= 2:
                    seen.add(url)
                    failed.pop(url, None)

            # Wait 2-3s between threads
            time.sleep(random.uniform(2.0, 3.5))

        context.close()

    # Save outputs
    ts = datetime.now().strftime("%Y-%m-%d_%H%M%S")
    if posts:
        out_file = OUT_DIR / f"{ts}.json"
        save_json(out_file, {
            "crawled_at": datetime.now().isoformat(timespec="seconds"),
            "posts_count": len(posts),
            "posts": posts
        })
        log(f"本轮抓取保存完毕: {out_file} (共 {len(posts)} 篇)")

    save_json(SEEN_FILE, sorted(list(seen)))
    save_json(PENDING_FILE, pending)
    save_json(FAILED_FILE, failed)

    state["last_run"] = datetime.now().isoformat(timespec="seconds")
    state["last_fetched"] = len(posts)
    save_json(STATE_FILE, state)

    log(f"会话结束！共入库 {len(posts)} 篇新面经。")

    # Auto Pipeline ETL
    if posts:
        log("启动自动 AI 提取流水线 (pipeline.py)...")
        pipeline_script = WORKPLACE_DIR / "scripts" / "pipeline.py"
        if pipeline_script.exists():
            subprocess.run(["/usr/bin/python3", str(pipeline_script)], cwd=str(WORKPLACE_DIR))
            # Re-bundle stdio MCP
            build_env = dict(os.environ)
            build_env["PATH"] = build_env.get("PATH", "") + ":/opt/homebrew/bin:/usr/local/bin"
            subprocess.run(
                ["npx", "esbuild", "scripts/mcp-stdio.ts", "--bundle", "--platform=node", "--format=esm", "--outfile=dist/mcp-stdio.mjs"],
                cwd=str(WORKPLACE_DIR),
                env=build_env
            )
            log("🎉 ETL 提取与 MCP 捆绑完成！")


if __name__ == "__main__":
    main()
