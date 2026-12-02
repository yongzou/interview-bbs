#!/usr/bin/env python3
"""
Interview Question Production ETL & Indexing Pipeline (Muse-Browser -> Interview-BBS)
Flow:
  1. Scan ~/Documents/Muse/interview-experiences/*.json (flexible JSON schema)
  2. Enforce quality & login gate (detect guest-mode / paywall-truncated posts)
  3. Extract pure, atomic, noise-free questions via:
     - --engine muse              (Zero-cost Muse CLI headless extraction)
     - --import-questions <file>  (Direct structured JSON ingestion from Muse or Antigravity)
     - --scan                     (Inspect pending unindexed posts & quality report)
  4. Deduplicate & append to src/data/seed-experiences.json (hot-reloaded by Next.js!)
  5. Update src/data/daily-stats.json (live 7-day dashboard & per-company curves)
  6. Update src/data/pipeline-status.json (pipeline health & error monitoring)
  7. Re-bundle dist/mcp-stdio.mjs (Cursor / Claude / Muse live MCP)
"""

import os
import sys
import json
import glob
import re
import hashlib
import argparse
import subprocess
import tempfile
from pathlib import Path
from datetime import datetime

ROOT_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = Path.home() / "Documents" / "Muse" / "interview-experiences"
SEED_FILE = ROOT_DIR / "src" / "data" / "seed-experiences.json"
INDEXED_SOURCES_FILE = ROOT_DIR / "src" / "data" / "indexed-sources.json"
DAILY_STATS_FILE = ROOT_DIR / "src" / "data" / "daily-stats.json"
PIPELINE_STATUS_FILE = ROOT_DIR / "src" / "data" / "pipeline-status.json"
DIST_MCP_FILE = ROOT_DIR / "dist" / "mcp-stdio.mjs"
MUSE_BIN = Path.home() / ".local" / "bin" / "muse"

TRACKED_COMPANIES = [
    "google", "amazon", "meta", "nvidia", "apple", "openai",
    "microsoft", "spacex", "airbnb", "uber", "pinterest",
    "snowflake", "databricks", "netflix", "waymo",
]

COMPANY_KEYWORDS = {
    "google": ["google", "谷歌", "狗家", "g家", "deepmind"],
    "openai": ["openai", "chatgpt"],
    "anthropic": ["anthropic", "claude", "人类学"],
    "nvidia": ["nvidia", "英伟达", "nvda"],
    "meta": ["meta", "facebook", "脸书"],
    "apple": ["apple", "苹果", "果家"],
    "microsoft": ["microsoft", "微软", "msai"],
    "spacex": ["spacex", "space x", "星舰", "星链", "starlink"],
    "amazon": ["amazon", "亚麻", "亚马逊", "aws"],
    "airbnb": ["airbnb", "爱彼迎", "爱比迎", "abnb"],
    "uber": ["uber", "优步"],
    "pinterest": ["pinterest", "品趣", "pin家"],
    "snowflake": ["snowflake", "snowflakes", "雪花"],
    "databricks": ["databricks", "砖厂", "数据砖", "数据🧱", "🧱厂", "dbx"],
    "netflix": ["netflix", "网飞", "奈飞", "nflx"],
    "waymo": ["waymo", "微莫"],
}

GUEST_MARKERS = [
    "游客，您好",
    "您当前积分为 0",
    "您需要 登录 才可以下载或查看附件",
]

PAYWALL_MARKERS = [
    "本帖隐藏的内容需要积分高于",
    "使用VIP即刻解锁阅读权限",
]

VALID_CATEGORIES = {"Coding", "System Design", "ML Architecture", "Mobile System Design"}

EXTRACTION_SYSTEM_PROMPT = """You are an authoritative Senior Staff Technical Interview Curator for Big Tech.
Read the raw interview forum post below and extract PURE, ATOMIC, TECHNICAL QUESTIONS for our question bank.

CRITICAL RULES:
1. ATOMICITY: If a post covers multiple distinct rounds (e.g. 1 Coding + 1 System Design), split them into separate independent JSON objects in the returned array.
2. ZERO FORUM NOISE: Completely remove author names, external links, hide warnings, "求大米", "挂经", complaints, visa talk.
3. FIELDS for each object:
   - company: lowercase string (google|amazon|meta|nvidia|apple|openai|anthropic|microsoft|spacex|airbnb|uber|pinterest|snowflake|databricks|netflix|waymo)
   - role: standardized role name (e.g. "Software Engineer", "Machine Learning Engineer")
   - level: e.g. "L4", "L5", "Senior", "Staff", "Intern", or null
   - category: strictly one of ["Coding", "System Design", "ML Architecture", "Mobile System Design"]
   - title: clear, authoritative technical title
   - requirements: array of 3 concise, concrete strings (problem statement, constraints/algorithm, follow-up)
   - leetcode_ref: related LeetCode number/title or system design archetype, or null
   - tags: array of lowercase technical tags (e.g. ["#graph", "#bfs", "#databricks-top"])
   - interview_date: YYYY-MM-DD or null
4. QUALITY FILTER: If the post has NO actual technical question (purely timeline, HR chat, or paywall-truncated with zero question substance), return [].

Output ONLY strictly valid JSON array (no markdown fences, no commentary).
"""


def infer_company(raw_company: str, title: str, content: str) -> str:
    if raw_company:
        c = raw_company.strip().lower()
        if c in COMPANY_KEYWORDS:
            return c
    haystack = f"{title} {content[:300]}".lower()
    for comp, kws in COMPANY_KEYWORDS.items():
        if any(kw in haystack for kw in kws):
            return comp
    return (raw_company or "google").strip().lower()


def check_post_quality(content: str):
    """Returns (is_guest_mode, is_paywall_truncated, clean_substance_len)."""
    is_guest = any(m in content for m in GUEST_MARKERS)
    is_paywall = any(m in content for m in PAYWALL_MARKERS)
    # Strip boilerplate to estimate real narrative length
    cleaned = content
    for noise in [
        "注册一亩三分地论坛，查看更多干货！",
        "您需要 登录 才可以下载或查看附件。没有帐号？注册账号",
        "您好！",
        "本帖隐藏的内容需要积分高于 188 才可浏览",
        "本帖隐藏的内容需要积分高于 200 才可浏览",
        "本帖隐藏的内容需要积分高于 150 才可浏览",
        "您当前积分为 0。",
        "使用VIP即刻解锁阅读权限或查看其他获取积分的方式",
        "游客，您好！",
        "VIP即刻解锁阅读权限 或 查看其他获取积分的方式",
        "Unlock interview details and practice with AI",
        "Popular Interview Questions from Top Companies",
    ]:
        cleaned = cleaned.replace(noise, "")
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return is_guest, is_paywall, len(cleaned)


def load_raw_posts(input_path: Path):
    """Flexible loader supporting {posts:[...]}, [...], or single post object."""
    files = []
    if input_path.is_file():
        files = [input_path]
    elif input_path.is_dir():
        files = sorted(glob.glob(str(input_path / "*.json")), reverse=True)

    posts = []
    for fpath in files:
        try:
            data = json.loads(Path(fpath).read_text(encoding="utf-8"))
            if isinstance(data, dict) and isinstance(data.get("posts"), list):
                items = data["posts"]
            elif isinstance(data, list):
                items = data
            elif isinstance(data, dict) and ("content" in data or "title" in data):
                items = [data]
            else:
                items = []
            for p in items:
                if isinstance(p, dict):
                    posts.append((fpath, p))
        except Exception as e:
            print(f"Warning: could not read {fpath}: {e}")
    return files, posts


def extract_with_muse(post: dict):
    """Run headless Muse CLI (unlimited Meta tokens, zero personal API cost)."""
    if not MUSE_BIN.exists():
        raise RuntimeError(f"Muse CLI not found at {MUSE_BIN}")

    full_prompt = (
        f"{EXTRACTION_SYSTEM_PROMPT}\n\n"
        f"Target Company Hint: {post.get('company', '')}\n"
        f"Post Title: {post.get('title', '')}\n"
        f"Post Date: {post.get('date', '')}\n"
        f"Post Content:\n{post.get('content', '')}\n"
    )

    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False, encoding="utf-8") as tf:
        tf.write(full_prompt)
        prompt_file = tf.name

    try:
        proc = subprocess.run(
            [
                str(MUSE_BIN), "exec",
                "--reasoning-effort", "low",
                "--disable-web-tools",
                "--disable-write",
                "--disable-shell",
                "--no-session-log",
                "--no-foreign-personal-context",
                "--prompt-file", prompt_file,
            ],
            capture_output=True,
            text=True,
            timeout=90,
        )
        raw_out = (proc.stdout or "").strip()
        if proc.returncode != 0 or not raw_out:
            err = (proc.stderr or "").strip()[:200]
            print(f"  [Muse CLI Error] exit={proc.returncode} {err}")
            return None

        # Extract JSON array from Muse stdout
        m = re.search(r"(\[\s*\{.*\}\s*\]|\[\s*\])", raw_out, re.DOTALL)
        if not m:
            print("  [Muse Parse Warning] No JSON array found in Muse output")
            return []
        items = json.loads(m.group(1))
        return items if isinstance(items, list) else []
    except Exception as e:
        print(f"  [Muse Exec Exception] {e}")
        return None
    finally:
        try:
            os.unlink(prompt_file)
        except OSError:
            pass


def update_daily_stats(all_questions: list):
    """Synchronize src/data/daily-stats.json with live per-company totals & today's delta."""
    approved = [q for q in all_questions if not q.get("status") or q.get("status") == "approved"]
    counts = {k: 0 for k in TRACKED_COMPANIES}
    for q in approved:
        comp = str(q.get("company", "")).lower().strip()
        if comp == "anthropic":
            counts["openai"] += 1
        elif comp in counts:
            counts[comp] += 1

    today_str = datetime.now().strftime("%Y-%m-%d")
    today_dt = datetime.now()
    today_label = f"{today_dt.month}月{today_dt.day}日 (今天)"

    stats = {"updated_at": datetime.now().isoformat(timespec="seconds"), "history": []}
    if DAILY_STATS_FILE.exists():
        try:
            stats = json.loads(DAILY_STATS_FILE.read_text(encoding="utf-8"))
        except Exception:
            pass

    history = stats.get("history", [])
    if history and history[-1].get("date") == today_str:
        prev = history[-2] if len(history) >= 2 else None
        prev_total = prev["all"]["total"] if prev else 0
        entry = {
            "date": today_str,
            "label": today_label,
            "all": {"delta": max(0, len(approved) - prev_total), "total": len(approved)},
            "companies": {},
        }
        for k in TRACKED_COMPANIES:
            prev_c = prev["companies"].get(k, {}).get("total", 0) if prev else 0
            entry["companies"][k] = {"delta": max(0, counts[k] - prev_c), "total": counts[k]}
        history[-1] = entry
    else:
        prev = history[-1] if history else None
        prev_total = prev["all"]["total"] if prev else 0
        entry = {
            "date": today_str,
            "label": today_label,
            "all": {"delta": max(0, len(approved) - prev_total), "total": len(approved)},
            "companies": {},
        }
        for k in TRACKED_COMPANIES:
            prev_c = prev["companies"].get(k, {}).get("total", 0) if prev else 0
            entry["companies"][k] = {"delta": max(0, counts[k] - prev_c), "total": counts[k]}
        history.append(entry)

    # Keep rolling 14 days
    stats["updated_at"] = datetime.now().isoformat(timespec="seconds")
    stats["history"] = history[-14:]
    DAILY_STATS_FILE.write_text(json.dumps(stats, indent=2, ensure_ascii=False), encoding="utf-8")
    return counts, len(approved)


def save_pipeline_status(summary: dict):
    status = {
        "last_run": datetime.now().isoformat(timespec="seconds"),
        **summary,
    }
    PIPELINE_STATUS_FILE.write_text(json.dumps(status, indent=2, ensure_ascii=False), encoding="utf-8")


def normalize_and_merge_questions(raw_items: list, existing_questions: list, source_hint: dict = None):
    existing_hashes = {q.get("content_hash") for q in existing_questions if q.get("content_hash")}
    existing_titles = {q.get("title", "").lower().strip() for q in existing_questions if q.get("title")}
    added = []
    today_str = datetime.now().strftime("%Y-%m-%d")

    for item in raw_items:
        if not isinstance(item, dict):
            continue
        q_title = str(item.get("title", "")).strip()
        reqs = item.get("requirements") or []
        if not q_title or not isinstance(reqs, list) or not reqs:
            continue
        if q_title.lower() in existing_titles:
            continue

        norm_company = infer_company(
            str(item.get("company", "") or (source_hint or {}).get("company", "")),
            q_title,
            " ".join(str(r) for r in reqs),
        )
        cat = item.get("category", "Coding")
        if cat not in VALID_CATEGORIES:
            cat = "Coding"

        hash_input = f"{norm_company}:{q_title}:{json.dumps(reqs, ensure_ascii=False)}"
        c_hash = hashlib.sha256(hash_input.encode("utf-8")).hexdigest()[:16]
        if c_hash in existing_hashes:
            continue

        date_str = item.get("interview_date")
        if not date_str and source_hint and source_hint.get("date"):
            m = re.search(r"(\d{4}-\d{2}-\d{2})", str(source_hint["date"]))
            if m:
                date_str = m.group(1)

        tags = item.get("tags") or []
        norm_tags = [t if str(t).startswith("#") else f"#{t}" for t in tags if t]

        q_obj = {
            "id": f"q-{norm_company}-{c_hash[:8]}",
            "company": norm_company,
            "role": item.get("role") or "Software Engineer",
            "level": item.get("level"),
            "category": cat,
            "title": q_title,
            "requirements": [str(r).strip() for r in reqs if str(r).strip()],
            "leetcode_ref": item.get("leetcode_ref"),
            "tags": norm_tags,
            "interview_date": date_str,
            "added_date": today_str,
            "content_hash": c_hash,
            "status": "approved",
        }
        added.append(q_obj)
        existing_hashes.add(c_hash)
        existing_titles.add(q_title.lower())
    return added


def rebundle_mcp():
    print("\n📦 Rebuilding MCP stdio bundle (dist/mcp-stdio.mjs)...")
    env = dict(os.environ)
    env["PATH"] = env.get("PATH", "") + ":/opt/homebrew/bin:/usr/local/bin"
    res = subprocess.run(
        ["npx", "esbuild", "scripts/mcp-stdio.ts", "--bundle", "--platform=node", "--format=esm", "--outfile=dist/mcp-stdio.mjs"],
        cwd=str(ROOT_DIR),
        env=env,
        capture_output=True,
        text=True,
    )
    if res.returncode == 0:
        print("✅ MCP stdio bundle updated!")
        return True
    print(f"⚠️ Warning: esbuild failed: {res.stderr[:200]}")
    return False


def main():
    parser = argparse.ArgumentParser(description="Interview-BBS Production ETL Pipeline (Muse -> Web & MCP)")
    parser.add_argument("--input", default=str(RAW_DIR), help="Raw JSON directory or file")
    parser.add_argument("--engine", choices=["muse"], default="muse", help="AI extraction engine (default: muse unlimited tokens)")
    parser.add_argument("--import-questions", help="Directly import a JSON file of pre-structured atomic questions")
    parser.add_argument("--scan", action="store_true", help="Scan pending raw files and print quality report without modifying DB")
    parser.add_argument("--limit", type=int, default=25, help="Max unindexed posts to process per run")
    parser.add_argument("--include-guest", action="store_true", help="Allow processing guest-mode/paywall posts instead of skipping them")
    parser.add_argument("--dry-run", action="store_true", help="Preview extraction without writing files")
    parser.add_argument("--force", action="store_true", help="Ignore indexed-sources cache")
    args = parser.parse_args()

    existing_questions = json.loads(SEED_FILE.read_text(encoding="utf-8")) if SEED_FILE.exists() else []
    indexed_sources = set()
    if INDEXED_SOURCES_FILE.exists() and not args.force:
        try:
            indexed_sources = set(json.loads(INDEXED_SOURCES_FILE.read_text(encoding="utf-8")))
        except Exception:
            pass

    # --- Direct Structured Import Mode ---
    if args.import_questions:
        imp_path = Path(args.import_questions)
        raw_items = json.loads(imp_path.read_text(encoding="utf-8"))
        if isinstance(raw_items, dict) and isinstance(raw_items.get("questions"), list):
            source_urls = raw_items.get("source_urls", [])
            raw_items = raw_items["questions"]
        else:
            source_urls = []

        new_questions = normalize_and_merge_questions(raw_items, existing_questions)
        print(f"✨ Direct Import: {len(new_questions)} new unique atomic questions ready (from {len(raw_items)} input items).")
        if args.dry_run or not new_questions:
            return

        all_questions = existing_questions + new_questions
        SEED_FILE.write_text(json.dumps(all_questions, indent=2, ensure_ascii=False), encoding="utf-8")
        for u in source_urls:
            if u:
                indexed_sources.add(u)
        INDEXED_SOURCES_FILE.write_text(json.dumps(sorted(indexed_sources), indent=2, ensure_ascii=False), encoding="utf-8")
        counts, total = update_daily_stats(all_questions)
        mcp_ok = rebundle_mcp()
        save_pipeline_status({
            "mode": "direct-import",
            "new_questions": len(new_questions),
            "total_questions": total,
            "mcp_rebuilt": mcp_ok,
            "errors": 0,
        })
        print(f"✅ Done! Total bank: {total} questions. Refresh http://localhost:3000 to see live updates immediately!")
        return

    # --- Raw Crawl Directory Scan / ETL Mode ---
    raw_files, all_posts = load_raw_posts(Path(args.input))
    unindexed = []
    guest_skipped = 0
    short_skipped = 0

    for fpath, post in all_posts:
        url = post.get("url") or hashlib.md5(f"{post.get('title','')}:{post.get('date','')}".encode()).hexdigest()
        if url in indexed_sources and not args.force:
            continue
        content = str(post.get("content", "")).strip()
        is_guest, is_paywall, sub_len = check_post_quality(content)
        if is_guest and not args.include_guest:
            guest_skipped += 1
            continue
        if sub_len < 60:
            short_skipped += 1
            continue
        unindexed.append((fpath, url, post, is_guest, is_paywall, sub_len))

    print("\n========================================================")
    print("🚀 INTERVIEW-BBS PRODUCTION ETL PIPELINE (MUSE-READY)")
    print("========================================================")
    print(f"• Raw JSON Files         : {len(raw_files)}")
    print(f"• Existing Question Bank : {len(existing_questions)} questions")
    print(f"• Eligible New Posts     : {len(unindexed)} (full logged-in posts)")
    print(f"• Guest/Paywall Filtered : {guest_skipped} (use 188+ logged-in browser!)")
    print(f"• Too-Short Filtered     : {short_skipped}")
    print("========================================================\n")

    if args.scan:
        for i, (fpath, url, post, is_guest, is_paywall, sub_len) in enumerate(unindexed[:30], 1):
            comp = infer_company(post.get("company", ""), post.get("title", ""), post.get("content", ""))
            tag = " [PAYWALL]" if is_paywall else ""
            print(f"  {i:2d}. [{comp.upper():10s}] {post.get('title','')[:55]} (len={sub_len}){tag}")
        save_pipeline_status({
            "mode": "scan",
            "eligible_posts": len(unindexed),
            "guest_filtered": guest_skipped,
            "total_questions": len(existing_questions),
            "errors": 0,
        })
        return

    if not unindexed:
        print("✅ No new eligible logged-in posts to index.")
        return

    new_questions = []
    errors = 0
    processed = 0

    for fpath, url, post, is_guest, is_paywall, sub_len in unindexed[: args.limit]:
        comp = infer_company(post.get("company", ""), post.get("title", ""), post.get("content", ""))
        post["company"] = comp
        print(f"[{processed + 1}/{min(len(unindexed), args.limit)}] Extracting [{comp.upper()}] {post.get('title','')[:55]}...")
        extracted = extract_with_muse(post)
        if extracted is None:
            errors += 1
            continue
        merged = normalize_and_merge_questions(extracted, existing_questions + new_questions, source_hint=post)
        for q in merged:
            print(f"  ✨ [{q['category']}] {q['title']}")
        new_questions.extend(merged)
        indexed_sources.add(url)
        processed += 1

    print(f"\n📊 Summary: processed={processed}, new_questions={len(new_questions)}, errors={errors}")
    if args.dry_run:
        print("[Dry Run] No files written.")
        return

    if new_questions:
        all_questions = existing_questions + new_questions
        SEED_FILE.write_text(json.dumps(all_questions, indent=2, ensure_ascii=False), encoding="utf-8")
        counts, total = update_daily_stats(all_questions)
        mcp_ok = rebundle_mcp()
    else:
        total = len(existing_questions)
        mcp_ok = False

    INDEXED_SOURCES_FILE.write_text(json.dumps(sorted(indexed_sources), indent=2, ensure_ascii=False), encoding="utf-8")
    save_pipeline_status({
        "mode": "muse-etl",
        "posts_processed": processed,
        "new_questions": len(new_questions),
        "guest_filtered": guest_skipped,
        "total_questions": total,
        "mcp_rebuilt": mcp_ok,
        "errors": errors,
    })
    print(f"🎉 Pipeline complete! Live bank size: {total} questions.")


if __name__ == "__main__":
    main()
