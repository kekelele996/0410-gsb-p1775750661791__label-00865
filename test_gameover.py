from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1280, 'height': 800})
    page.goto('http://localhost:8080')

    # 等待加载器消失
    page.wait_for_selector('#loader', state='hidden', timeout=10000)
    page.wait_for_timeout(500)

    # 开始游戏
    start_btn = page.locator('#btn-start')
    start_btn.click()
    page.wait_for_timeout(500)
    print("✅ 游戏已开始")

    # 通过JavaScript直接触发游戏结束
    # 先让游戏运行一段时间积累一些分数和击杀
    page.wait_for_timeout(3000)

    # 触发游戏结束
    page.evaluate('''() => {
        // 模拟增加一些分数和击杀
        if (window.game) {
            window.game.scoreManager.score = 1500;
            window.game.scoreManager.level = 3;
            window.game.scoreManager.kills = 10;
            window.game.gameOver();
        }
    }''')

    page.wait_for_timeout(500)
    page.screenshot(path='/tmp/gameover_screen.png', full_page=False)
    print("✅ 游戏结束画面已截图")

    # 检查是否有名字输入区域（如果是高分）
    name_input = page.locator('#name-input-section')
    is_hidden = name_input.evaluate('el => el.classList.contains("hidden")')
    if name_input.count() > 0 and not is_hidden:
        print("✅ 检测到名字输入区域（高分）")

        # 输入名字
        page.fill('#player-name-input', '测试玩家')
        page.wait_for_timeout(300)
        page.screenshot(path='/tmp/name_input.png', full_page=False)
        print("✅ 名字已输入")

        # 保存分数
        save_btn = page.locator('#btn-save-score')
        save_btn.click()
        page.wait_for_timeout(500)
        page.screenshot(path='/tmp/leaderboard_with_entry.png', full_page=False)
        print("✅ 分数已保存，排行榜已显示")

        # 关闭排行榜，回到游戏结束界面
        close_btn = page.locator('#btn-close-leaderboard')
        close_btn.click()
        page.wait_for_timeout(300)
        page.screenshot(path='/tmp/back_to_gameover.png', full_page=False)
        print("✅ 排行榜已关闭")
    else:
        print("ℹ️ 未达到高分，不显示输入区域")

    browser.close()
    print("\n测试完成！")
