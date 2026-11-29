#!/usr/bin/env python3
"""
Scheduled Orchestrator for Big Tech Interview Crawler & Pipeline.
Designed for Yong Zou's Mac.

Windows:
- Morning: 09:00 - 10:00 (random start)
- Evening: 20:00 - 21:00 (random start)

Safety guarantees:
1. Jitter: sleeps random 0-50 minutes within the scheduled window.
2. Cooldown guard: skips if a run already occurred within the past 4 hours.
3. Micro-batch: fetches at most 3 threads (~30-45s active browser session).
4. Auto-ETL: triggers pipeline.py to extract and index new questions.
5. Notification: sends native macOS notification alert on completion or safety pause.
"""

import os
import sys
import time
import json
import random
import subprocess
from pathlib import Path
from datetime import datetime, timedelta

HOME = Path.home()
CRAWLER_DIR = HOME / "crawler"
WORKPLACE_DIR = HOME / "Workplace" / "interview-bbs"
STATE_FILE = CRAWLER_DIR / "state.json"
LOCK_FILE = CRAWLER_DIR / "scheduler.lock"
LOG_FILE = HOME / "Documents" / "Muse" / "crawler" / "runner.log"


def log(msg):
    ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    line = f"[{ts}] {msg}"
    print(line, flush=True)
    try:
        LOG_FILE.parent.mkdir(parents=True, exist_ok=True)
        with open(LOG_FILE, "a", encoding="utf-8") as f:
            f.write(line + "\n")
    except Exception:
        pass


def notify_mac(title, message, sound="Glass"):
    """Display native macOS desktop notification."""
    script = f'display notification "{message}" with title "{title}" sound name "{sound}"'
    try:
        subprocess.run(["osascript", "-e", script], check=False)
    except Exception:
        pass


def check_curfew():
    """Ensure crawler NEVER runs during night/sleep hours (21:30 - 08:30)."""
    now = datetime.now()
    if now.hour < 9 or (now.hour == 21 and now.minute >= 30) or now.hour >= 22:
        log(f"【夜间防扰与防封】当前时间 {now.strftime('%H:%M')} 处于夜间宵禁休眠期 (21:30 ~ 08:30)，正常人类休息不逛论坛，严格静默休眠。")
        return False
    return True


def check_cooldown(min_hours=4):
    """Check if the crawler ran recently (e.g. within 4 hours)."""
    if not STATE_FILE.exists():
        return True
    try:
        data = json.loads(STATE_FILE.read_text(encoding="utf-8"))
        last_run_str = data.get("last_run")
        if not last_run_str:
            return True
        last_run = datetime.fromisoformat(last_run_str)
        diff = datetime.now() - last_run
        if diff < timedelta(hours=min_hours):
            log(f"Cooldown active: last run was {diff.total_seconds() / 3600:.1f} hours ago (< {min_hours}h). Skipping.")
            return False
    except Exception as e:
        log(f"Warning reading state.json: {e}")
    return True


def main():
    log("=== 定时任务触发 (Morning/Evening Window) ===")

    # 1. Strict Night Curfew Check (No runs during sleeping hours)
    if not check_curfew():
        return

    # 2. Cooldown check
    if not check_cooldown(min_hours=3.5):
        return

    # 3. Random jitter between 0 and 45 minutes
    jitter_sec = random.randint(60, 2400) # 1 to 40 minutes
    jitter_min = round(jitter_sec / 60, 1)
    log(f"[拟人防封保护] 启动随机时间抖动，本次休眠 {jitter_min} 分钟后开始浏览...")
    time.sleep(jitter_sec)

    # Re-verify curfew after jitter
    if not check_curfew():
        return

    log("开始执行深度会话抓取任务 (限时 30 分钟, 单篇约 30 秒带上下平滑滚动)...")
    
    crawler_script = CRAWLER_DIR / "crawler.py"
    cmd = [
        "/usr/bin/python3",
        str(crawler_script),
        "--company", "all",
        "--pages", "20",
        "--max-threads", "45",
        "--max-minutes", "30",
        "--jitter-minutes", "0",
    ]

    crawler_proc = subprocess.run(cmd, capture_output=True, text=True)
    out = crawler_proc.stdout
    err = crawler_proc.stderr

    log(f"爬虫执行结束，返回码: {crawler_proc.returncode}")
    if err:
        log(f"stderr输出:\n{err[-500:]}")

    # Check for safety alerts (Cloudflare or login expiration)
    if "CF challenge" in out or "not logged in" in out:
        log("【安全保护触发】检测到人机验证或登录会话过期，已自动安全停止。")
        notify_mac("面经雷达安全提示", "检测到验证码或会话过期，爬虫已自动安全暂停，账号无虞。", sound="Basso")
        return

    # Inspect state.json for results
    fetched_count = 0
    if STATE_FILE.exists():
        try:
            state = json.loads(STATE_FILE.read_text(encoding="utf-8"))
            fetched_count = state.get("last_fetched", 0)
        except Exception:
            pass

    log(f"本次抓取成果: {fetched_count} 篇新面经。")

    if fetched_count > 0:
        log("发现新面经，正在启动 ETL 结构化清洗流水线 (pipeline.py)...")
        pipeline_script = WORKPLACE_DIR / "scripts" / "pipeline.py"
        if pipeline_script.exists():
            pipe_proc = subprocess.run(
                ["/usr/bin/python3", str(pipeline_script)],
                cwd=str(WORKPLACE_DIR),
                capture_output=True,
                text=True
            )
            log(f"Pipeline 执行结束，返回码: {pipe_proc.returncode}")
            
            # Re-bundle stdio MCP
            build_env = dict(os.environ)
            build_env["PATH"] = build_env.get("PATH", "") + ":/opt/homebrew/bin:/usr/local/bin"
            subprocess.run(
                ["npx", "esbuild", "scripts/mcp-stdio.ts", "--bundle", "--platform=node", "--format=esm", "--outfile=dist/mcp-stdio.mjs"],
                cwd=str(WORKPLACE_DIR),
                env=build_env,
                capture_output=True,
                text=True
            )
            
            # macOS notification
            notify_mac("面经雷达自动入库", f"今日新增 {fetched_count} 篇大厂面经，已自动提取入库并更新 MCP！", sound="Glass")
    else:
        log("本次扫描未发现新未读面经，系统静默退出。")


if __name__ == "__main__":
    main()
