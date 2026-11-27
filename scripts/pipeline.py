#!/usr/bin/env python3
"""
Interview Question ETL & Indexing Pipeline
Flow: Raw Crawled JSON -> Clean Structured Question Extraction (AI Engine) -> Build Index & Multi-Target Sync
"""

import os
import sys
import json
import glob
import re
import hashlib
import argparse
import urllib.request
from pathlib import Path
from datetime import datetime

ROOT_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = Path.home() / "Documents" / "Muse" / "interview-experiences"
SEED_FILE = ROOT_DIR / "src" / "data" / "seed-experiences.json"
INDEXED_SOURCES_FILE = ROOT_DIR / "src" / "data" / "indexed-sources.json"
DIST_MCP_FILE = ROOT_DIR / "dist" / "mcp-stdio.mjs"

# Find Gemini API Key
def get_gemini_api_key():
    if os.environ.get("GEMINI_API_KEY"):
        return os.environ["GEMINI_API_KEY"].strip()
    
    # Check common local config paths
    search_paths = [
        ROOT_DIR / ".env.local",
        ROOT_DIR / ".env",
        Path.home() / "Workplace" / "rememfit" / ".env.local",
        Path.home() / "Workplace" / "freelingo" / "web-client" / ".env",
    ]
    for p in search_paths:
        if p.exists():
            for line in p.read_text(encoding="utf-8", errors="ignore").splitlines():
                if line.strip().startswith("GEMINI_API_KEY="):
                    val = line.strip().split("=", 1)[1].strip().strip('"').strip("'")
                    if val:
                        return val
    return None

EXTRACTION_SYSTEM_PROMPT = """You are an authoritative Senior Staff Technical Interview Curator for Big Tech (Google, Meta, Apple, Amazon, OpenAI, Nvidia, etc.).
Your job is to read raw interview forum posts and extract PURE, ATOMIC, TECHNICAL QUESTIONS for our elite question bank.

CRITICAL RULES:
1. ATOMICITY: If a post covers multiple distinct rounds (e.g. 1 Coding problem and 1 System Design problem), split them into separate independent question objects in the returned JSON array.
2. ZERO FORUM NOISE: Completely remove all:
   - Forum noise, author usernames, external links, hide warnings, "求大米", "挂经", "求内推", emotional commentary, visa complaints.
   - The question must read as a standalone authoritative problem specification, as if written by LeetCode or a Senior Bar Raiser.
3. STRUCTURE:
   - company: lowercase string (e.g. "google", "meta", "apple", "nvidia", "amazon", "openai")
   - role: standardized role name (e.g. "Software Engineer", "Machine Learning Engineer", "Systems Engineer", "Mobile Engineer")
   - level: e.g. "L3", "L4", "L5", "Senior", "Staff", "Intern" or null if not specified
   - category: strictly one of ["Coding", "System Design", "ML Architecture", "Mobile System Design"]
   - title: clear, technical title (e.g. "网格多源最短距离选址优化", "有向道路最小反向行驶次数 (0-1 BFS)")
   - requirements: array of strings containing numbered requirements (1, 2, 3...) detailing initial problem statement, constraints, data structures, and follow-ups.
   - leetcode_ref: related LeetCode problem if matched/adapted (e.g. "317 Shortest Distance from All Buildings (变体)") or null
   - tags: array of lowercase technical keyword tags (e.g. ["bfs", "graph", "shortest-path", "matrix"])
   - interview_date: YYYY-MM-DD extracted from post date, or null
4. QUALITY FILTER: If the post is purely a timeline question, complaint, general discussion, or has NO actual interview question / technical prompt details, return an EMPTY array: [].

Output strictly valid JSON (an array of objects). Do not wrap in markdown or backticks.
"""

def extract_questions_with_gemini(post: dict, api_key: str):
    """Call Gemini to parse raw post into clean atomic QuestionItem list."""
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
    
    prompt = f"""Target Company Hint: {post.get('company')}
Post Title: {post.get('title')}
Post Date: {post.get('date')}
Post Content:
{post.get('content', '')}
"""
    
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "systemInstruction": {"parts": [{"text": EXTRACTION_SYSTEM_PROMPT}]},
        "generationConfig": {
            "temperature": 0.1,
            "responseMimeType": "application/json"
        }
    }
    
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"}
    )
    
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
            # Clean markdown wrappers if any
            if text.startswith("```json"):
                text = text[7:]
            if text.startswith("```"):
                text = text[3:]
            if text.endswith("```"):
                text = text[:-3]
            
            items = json.loads(text.strip())
            if isinstance(items, dict):
                items = [items]
            return items if isinstance(items, list) else []
    except Exception as e:
        print(f"  [AI Extraction Error] {e}")
        return []

def main():
    parser = argparse.ArgumentParser(description="Interview Question ETL & Indexing Pipeline")
    parser.add_argument("--input", default=str(RAW_DIR), help="Path to raw JSON directory or file")
    parser.add_argument("--limit", type=int, default=15, help="Max unindexed posts to process in this run")
    parser.add_argument("--dry-run", action="store_true", help="Preview extracted questions without updating index")
    parser.add_argument("--force", action="store_true", help="Re-process all posts ignoring indexed-sources cache")
    args = parser.parse_args()

    api_key = get_gemini_api_key()
    if not api_key:
        print("ERROR: GEMINI_API_KEY not found in environment or local .env files.")
        sys.exit(1)

    # 1. Load existing questions & hashes
    existing_questions = []
    if SEED_FILE.exists():
        try:
            existing_questions = json.loads(SEED_FILE.read_text(encoding="utf-8"))
        except Exception:
            existing_questions = []
    
    existing_hashes = {q["content_hash"] for q in existing_questions if "content_hash" in q}
    existing_titles = {q["title"].lower().strip() for q in existing_questions if "title" in q}

    # 2. Load indexed sources tracker
    indexed_sources = set()
    if INDEXED_SOURCES_FILE.exists() and not args.force:
        try:
            indexed_sources = set(json.loads(INDEXED_SOURCES_FILE.read_text(encoding="utf-8")))
        except Exception:
            indexed_sources = set()

    # 3. Collect raw posts
    raw_files = []
    input_path = Path(args.input)
    if input_path.is_file():
        raw_files = [input_path]
    elif input_path.is_dir():
        raw_files = sorted(glob.glob(str(input_path / "*.json")), reverse=True)
    
    unindexed_posts = []
    for fpath in raw_files:
        try:
            data = json.loads(Path(fpath).read_text(encoding="utf-8"))
            for p in data.get("posts", []):
                url = p.get("url", "")
                if url and (url not in indexed_sources or args.force):
                    unindexed_posts.append((fpath, p))
        except Exception as e:
            print(f"Warning: could not read {fpath}: {e}")

    print(f"\n========================================================")
    print(f"🚀 INTERVIEW QUESTION ETL & INDEXING PIPELINE")
    print(f"========================================================")
    print(f"• Raw Files Discovered : {len(raw_files)}")
    print(f"• Total Unindexed Posts: {len(unindexed_posts)}")
    print(f"• Existing Index Size  : {len(existing_questions)} questions")
    print(f"• Batch Processing Cap : {args.limit}")
    print(f"• Mode                 : {'DRY RUN (Preview Only)' if args.dry_run else 'PRODUCTION WRITE'}")
    print(f"========================================================\n")

    if not unindexed_posts:
        print("✅ All crawled posts are already fully indexed! Nothing to do.")
        return

    processed_count = 0
    new_questions = []

    for fpath, post in unindexed_posts[:args.limit]:
        title = post.get("title", "")
        url = post.get("url", "")
        content = post.get("content", "").strip()
        comp = post.get("company", "unknown").upper()
        
        print(f"[{processed_count + 1}/{min(len(unindexed_posts), args.limit)}] Analyzing [{comp}] {title[:55]}...")
        
        # Check if content has enough substance
        if len(content) < 80:
            print("  ↳ Skipping: Content too short / empty narrative")
            indexed_sources.add(url)
            processed_count += 1
            continue

        extracted = extract_questions_with_gemini(post, api_key)
        
        if not extracted:
            print("  ↳ Filtered out: No actionable technical interview questions found (chat/timeline)")
            indexed_sources.add(url)
            processed_count += 1
            continue

        valid_for_this_post = 0
        for item in extracted:
            q_title = item.get("title", "").strip()
            if not q_title or q_title.lower() in existing_titles:
                continue

            # Generate stable hash & ID
            norm_company = item.get("company", post.get("company", "google")).lower().strip()
            hash_input = f"{norm_company}:{q_title}:{json.dumps(item.get('requirements', []))}"
            c_hash = hashlib.sha256(hash_input.encode("utf-8")).hexdigest()
            
            if c_hash in existing_hashes:
                continue

            q_id = f"q-{norm_company}-{c_hash[:8]}"
            date_str = item.get("interview_date")
            if not date_str and post.get("date"):
                # fallback parse post date
                m = re.search(r"(\d{4}-\d{2}-\d{2})", post["date"])
                if m:
                    date_str = m.group(1)

            question_obj = {
                "id": q_id,
                "company": norm_company,
                "role": item.get("role", "Software Engineer"),
                "level": item.get("level"),
                "category": item.get("category", "Coding"),
                "title": q_title,
                "requirements": item.get("requirements", []),
                "leetcode_ref": item.get("leetcode_ref"),
                "tags": item.get("tags", []),
                "interview_date": date_str,
                "content_hash": c_hash,
                "status": "approved"
            }

            new_questions.append(question_obj)
            existing_hashes.add(c_hash)
            existing_titles.add(q_title.lower())
            valid_for_this_post += 1
            print(f"  ✨ Extracted: [{question_obj['category']}] {q_title} ({len(question_obj['requirements'])} requirements)")

        indexed_sources.add(url)
        processed_count += 1

    print(f"\n========================================================")
    print(f"📊 EXTRACTION SUMMARY")
    print(f"========================================================")
    print(f"• Posts Analyzed    : {processed_count}")
    print(f"• New Atomic Questions: {len(new_questions)}")

    if not new_questions:
        print("No new unique technical questions to add.")
        if not args.dry_run:
            INDEXED_SOURCES_FILE.write_text(json.dumps(sorted(indexed_sources), indent=2, ensure_ascii=False))
        return

    for idx, q in enumerate(new_questions, 1):
        print(f"\n{idx}. [{q['company'].upper()}] [{q['category']}] {q['title']}")
        print(f"   Role/Level : {q['role']} ({q['level'] or 'Standard'})")
        print(f"   Date       : {q['interview_date'] or 'N/A'}")
        if q['leetcode_ref']:
            print(f"   LeetCode   : {q['leetcode_ref']}")
        print("   Key Requirements:")
        for r_idx, req in enumerate(q['requirements'][:3], 1):
            print(f"     {r_idx}. {req}")

    if args.dry_run:
        print(f"\n[Dry Run] No files modified.")
        return

    # Write to seed-experiences.json
    all_questions = existing_questions + new_questions
    SEED_FILE.write_text(json.dumps(all_questions, indent=2, ensure_ascii=False))
    print(f"\n✅ Updated {SEED_FILE} (Total: {len(all_questions)} questions)")

    # Update indexed sources cache
    INDEXED_SOURCES_FILE.write_text(json.dumps(sorted(indexed_sources), indent=2, ensure_ascii=False))
    print(f"✅ Updated {INDEXED_SOURCES_FILE}")

    # Re-bundle Muse stdio script
    print(f"\n📦 Rebuilding Muse MCP bundle (mcp-stdio.mjs)...")
    res = os.system(f"cd {ROOT_DIR} && npx esbuild scripts/mcp-stdio.ts --bundle --platform=node --format=esm --outfile=dist/mcp-stdio.mjs > /dev/null 2>&1")
    if res == 0:
        print("✅ Muse MCP bundle updated successfully!")
    else:
        print("⚠️ Warning: esbuild failed, please check dist/mcp-stdio.mjs")

    print(f"\n🎉 Pipeline run complete! Ready to deploy or commit.")

if __name__ == "__main__":
    main()
