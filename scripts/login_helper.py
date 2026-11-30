#!/usr/bin/env python3
"""
One-Time 1point3acres Login Helper (100% Isolated).
Opens a clean standalone Playwright browser window so you can log into
1point3acres once. The session is saved to ~/crawler/isolated_session.

It NEVER touches your main Google Chrome, NEVER reads your Chrome profile,
and NEVER touches your Google/Gmail accounts.
"""

import time
from pathlib import Path
from playwright.sync_api import sync_playwright

SESSION_DIR = Path.home() / "crawler" / "isolated_session"
SESSION_DIR.mkdir(parents=True, exist_ok=True)

def main():
    print("=" * 60)
    print("正在启动独立的专属登录窗口（Playwright 纯净内核，绝对不碰您的主 Chrome）...")
    print("请在弹出的浏览器窗口中登录您的一亩三分地账号。")
    print("登录成功后，脚本会自动检测并保存会话，随后自动关闭窗口。")
    print("=" * 60, flush=True)

    with sync_playwright() as p:
        context = p.chromium.launch_persistent_context(
            user_data_dir=str(SESSION_DIR),
            headless=False,
            viewport={"width": 1280, "height": 800},
            user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
        )
        page = context.pages[0] if context.pages else context.new_page()
        page.goto("https://www.1point3acres.com/bbs/logging.php?action=login", wait_until="domcontentloaded")

        # Wait for login cookie to appear
        logged_in = False
        for _ in range(300): # Wait up to 5 minutes
            cookies = context.cookies("https://www.1point3acres.com")
            cookie_names = [c["name"] for c in cookies]
            if any("auth" in name for name in cookie_names):
                logged_in = True
                break
            time.sleep(1)

        if logged_in:
            print("\n🎉 检测到一亩三分地账号已成功登录！")
            print(f"会话凭证已独立持久化保存在: {SESSION_DIR}")
            print("正在安全关闭独立窗口...")
            time.sleep(2)
        else:
            print("\n⚠️ 超时未检测到登录完成，本次窗口已关闭。")

        context.close()

if __name__ == "__main__":
    main()
