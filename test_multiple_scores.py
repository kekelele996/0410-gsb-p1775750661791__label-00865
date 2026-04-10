from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1280, 'height': 800})

    # 添加多个测试分数
    test_scores = [
        ('张三', 2000, 4, 15),
        ('李四', 800, 2, 5),
        ('王五', 3500, 6, 25),
        ('赵六', 1200, 3, 8),
    ]

    for name, score, level, kills in test_scores:
        page.goto('http://localhost:8080')
        page.wait_for_selector('#loader', state='hidden', timeout=10000)
        page.wait_for_timeout(500)

        # 开始游戏
        start_btn = page.locator('#btn-start')
        start_btn.click()
        page.wait_for_timeout(300)

        # 触发游戏结束并设置分数
        page.evaluate(f'''() => {{
            if (window.game) {{
                window.game.scoreManager.score = {score};
                window.game.scoreManager.level = {level};
                window.game.scoreManager.kills = {kills};
                window.game.gameOver();
            }}
        }}''')

        page.wait_for_timeout(300)

        # 输入名字并保存
        page.fill('#player-name-input', name)
        page.wait_for_timeout(200)
        save_btn = page.locator('#btn-save-score')
        save_btn.click()
        page.wait_for_timeout(300)

        # 关闭排行榜
        close_btn = page.locator('#btn-close-leaderboard')
        close_btn.click()
        page.wait_for_timeout(200)

        print(f"✅ 已添加: {name} - {score}分")

    # 最后查看完整的排行榜
    page.goto('http://localhost:8080')
    page.wait_for_selector('#loader', state='hidden', timeout=10000)
    page.wait_for_timeout(500)

    leaderboard_btn = page.locator('#btn-view-leaderboard')
    leaderboard_btn.click()
    page.wait_for_timeout(500)
    page.screenshot(path='/tmp/leaderboard_full.png', full_page=False)
    print("✅ 完整排行榜已截图")

    browser.close()
    print("\n测试完成！")
