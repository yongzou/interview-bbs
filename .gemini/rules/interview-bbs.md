# Interview-BBS Project Rules

Whenever working on this repository:
1. Always read `PROJECT_STATE.md` first to understand current progress, counts, and active watermarks.
2. NEVER copy the user's full Chrome profile or Google cookies (always enforce cookie sanitization in `copy_profile()` to protect Gmail).
3. NEVER add automated cron jobs or launchd plists for the crawler.
4. When crawling, use the safe human-reading 20-minute mode:
   `/usr/bin/python3 /Users/yong/crawler/crawler.py --max-minutes 20 --max-pages 15`
5. When indexing, use `npm run pipeline` from the repository root.
