from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1280, 'height': 800})
    page.goto('http://localhost:8080')

    # 等待加载器消失
    page.wait_for_selector('#loader', state='hidden', timeout=10000)
    page.wait_for_timeout(500)

    # 截图查看初始状态
    page.screenshot(path='/tmp/initial_state.png', full_page=False)
    print("✅ 初始状态已截图")

    # 检查排行榜按钮是否存在
    leaderboard_btn = page.locator('#btn-view-leaderboard')
    if leaderboard_btn.count() > 0:
        print("✅ 排行榜按钮存在")
        leaderboard_btn.click()
        page.wait_for_timeout(500)
        page.screenshot(path='/tmp/leaderboard_empty.png', full_page=False)
        print("✅ 空排行榜已截图")

        # 关闭排行榜
        close_btn = page.locator('#btn-close-leaderboard')
        if close_btn.count() > 0:
            close_btn.click()
            page.wait_for_timeout(300)
            print("✅ 排行榜关闭按钮可用")
    else:
        print("❌ 排行榜按钮不存在")

    # 开始游戏
    start_btn = page.locator('#btn-start')
    if start_btn.count() > 0:
        start_btn.click()
        page.wait_for_timeout(500)
        print("✅ 游戏已开始")
    else:
        print("❌ 开始按钮不存在")

    # 截图游戏画面
    page.screenshot(path='/tmp/game_started.png', full_page=False)

    browser.close()
    print("\n测试完成！")
