"""Run against the static checkout on port 8100 with Playwright and Chromium."""
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium')
    for width in (1440, 390, 375, 320, 768, 900, 1024):
        page = browser.new_page(viewport={'width': width, 'height': 960}, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_default_timeout(2000)
        page.goto('http://127.0.0.1:8100/')
        page.evaluate('document.fonts.ready')
        def fits():
            assert page.evaluate('document.body.scrollWidth <= innerWidth'), width

        fits()
        assert page.locator('.board').count() == 2
        assert page.eval_on_selector('.brand img', "img => img.naturalWidth > 0 && img.currentSrc.endsWith('front_ad_logo.svg')")
        assert page.locator('link[rel=icon]').count() == 3
        assert page.eval_on_selector_all('link[rel=icon]', 'async links => (await Promise.all(links.map(l=>fetch(l.href)))).every(r=>r.ok)')
        page.focus('[data-close]')
        page.keyboard.press('Enter')
        assert page.locator('[data-schedule]:focus-visible').count()
        if page.is_visible('.more'):
            page.focus('.more')
            page.keyboard.press('Space')
            assert page.locator('.rail.open').count()
            page.keyboard.press('Enter')
            assert not page.locator('.rail.open').count()
        for card in page.locator('.programs button').all():
            card.focus()
            page.keyboard.press('Enter')
            assert page.inner_text('#dialogTitle') == card.get_attribute('data-info')
            page.keyboard.press('Escape')
            assert card.evaluate('el => el.matches(":focus-visible")')
        assert page.eval_on_selector_all('.arrows button, .chips button', 'els=>els.every(e=>e.offsetWidth>=44 && e.offsetHeight>=44)')
        page.reload()
        assert not page.locator('aside').count()
        page.click('[data-mode="0"][data-step="1"]')
        assert page.inner_text('.board:first-child h2') == 'AIR RUN 02'
        assert page.inner_text('.board:last-child h2') == '해피 유나 데이'
        page.click('[data-schedule]')
        page.click('dialog .line:first-of-type')
        assert page.inner_text('#dialogTitle') == 'AIR RUN 02'
        page.keyboard.press('Escape')
        page.click('[data-category="여행"]')
        assert '아직 신규 등록 광고가 없어요' in page.inner_text('.empty')
        page.click('nav a[href="#explore"]')
        page.wait_for_selector('.filters')
        assert not page.locator('.version').count()
        assert page.eval_on_selector_all('select', 'els=>els.every(e=>e.offsetHeight>=44)')
        fits()
        page.fill('.filters input','여름')
        assert page.locator('.card').count() == 1
        page.select_option('[data-axis=type]', label='랜덤 뽑기')
        assert page.locator('.none').count()
        page.click('[data-reset]')
        assert page.locator('.card').count() == 8
        page.click('nav a[href="#archive"]')
        page.wait_for_selector('.notice')
        page.select_option('[data-axis=mode]', label='과거 송출')
        assert page.locator('.card').count() == 2
        fits()
        page.click('nav a[href="#community"]')
        page.click('[data-folder="음악"]')
        page.click('[data-post="0"]')
        page.click('dialog [data-ad]')
        assert page.inner_text('#dialogTitle') == 'Blue Summer'
        page.keyboard.press('Escape')
        fits()
        page.click('.apply')
        assert '직접 제작' in page.inner_text('dialog')
        assert not page.locator('input[type=file],iframe').count()
        assert not errors, errors
        page.close()
        print(width, 'PASS')
