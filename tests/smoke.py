"""Run against the local server with Python Playwright and Chromium."""
import os
import shutil

from playwright.sync_api import sync_playwright


def check(browser):
    context = browser.new_context(viewport={"width": 390, "height": 844},
                                  has_touch=True, is_mobile=True)
    page = context.new_page()
    page.set_default_timeout(6000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3000/"))
    page.wait_for_function("navigator.serviceWorker.controller !== null")
    page.wait_for_function("document.querySelector('#bubble').textContent.length > 0")
    assert page.evaluate("document.querySelector('link[rel=manifest]').href.endsWith('manifest.webmanifest')")

    def state():
        return page.evaluate("JSON.parse(localStorage.getItem('snezhok:v1'))")

    page.tap("#pet")
    assert state()["heart"] > 85
    pet = page.locator("#pet").bounding_box()
    x, y = pet["x"] + pet["width"]/2, pet["y"] + pet["height"]/2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x, y + pet["height"]*.3, steps=4)
    page.mouse.up()
    assert "У-у-ух" in page.inner_text("#bubble")
    page.tap("#feed")
    assert round(state()["food"]) == 87, state()
    page.drag_and_drop("#feed", "#pet")
    assert state()["food"] == 100
    page.tap("#sleep")
    assert state()["asleep"] and page.is_disabled("#play")
    page.reload()
    page.wait_for_selector(".sleeping")
    page.tap("#home")
    assert not state()["asleep"]
    page.tap("#tree")
    page.tap("#options")
    page.tap("#toggleSnow")
    assert not state()["snow"]
    page.tap("#close")
    page.tap("#stats")
    assert page.locator("dialog .bar").count() == 3
    page.tap("#close")
    page.tap("#play")
    for i in range(3):
        page.wait_for_selector(".flake")
        bb = page.locator(".flake").first.bounding_box()
        page.touchscreen.tap(bb["x"]+bb["width"]/2, bb["y"]+bb["height"]/2)
        assert state()["stars"] == 6+i
    page.tap("#stop")
    assert state()["best"] == 3
    page.tap("#dress")
    page.tap(".suit:nth-child(3)")
    assert state()["outfit"] == 2 and state()["stars"] == 0
    page.tap("#coins")
    page.tap(".suit:nth-child(4)")
    assert state()["outfit"] == 2 and state()["stars"] == 0
    page.tap("#close")
    page.tap("#sound")
    context.set_offline(True)
    page.reload()
    page.wait_for_selector("#stats svg")
    assert state()["outfit"] == 2 and not state()["sound"]
    assert page.evaluate("document.fonts.ready.then(()=>document.fonts.check('16px Pixel'))")
    assert page.evaluate("fetch('./assets/portrait.png').then(r=>r.ok)")
    assert page.evaluate("fetch('./assets/winter.png').then(r=>r.ok)")
    page.tap("#pet")
    assert not errors, errors
    print("Touch, feeding, sleep, wardrobe, game, settings, offline OK")
    context.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        chromium = pw.chromium.launch(executable_path=shutil.which("chromium"))
        check(chromium)
        chromium.close()
