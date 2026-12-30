"""Exercise the bundled sample in a fresh offline browser context per viewport."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def exercise(browser, width, height):
    mobile = width == 360
    page = browser.new_page(
        viewport={"width": width, "height": height},
        offline=True, has_touch=mobile, is_mobile=mobile,
        reduced_motion="reduce" if mobile else "no-preference",
    )
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto((Path(__file__).resolve().parents[1] / "index.html").as_uri())

    def button(name):
        return page.get_by_role("button", name=name, exact=True)

    def advance():
        page.wait_for_timeout(310)  # App ignores accidental taps for 260 ms.
        page.locator(".action").click()

    page.locator(".subjects button").filter(has_text="数学").click()
    button("練習を始める").click()
    choices = page.locator("[data-choice]")
    for i, value in enumerate(["18", "22", "24", "26"], 1):
        expect(choices.nth(i - 1)).to_have_accessible_name(f"選択肢{i}番、{value}")
    before = choices.evaluate_all("els => els.map(e => e.offsetTop)")
    first = button("選択肢1番、18")
    first.tap() if mobile else first.click()
    for label, style, symbol in [
        ("不正解、選択肢1番、18", "dashed", "×"),
        ("正解、選択肢2番、22", "solid", "✓"),
    ]:
        choice = button(label)
        expect(choice).to_be_disabled()
        expect(choice).to_have_css("outline-style", style)
        expect(choice).to_have_css("outline-width", "2px")
        expect(choice.locator("b")).to_have_text(symbol)
    assert choices.evaluate_all("els => els.map(e => e.offsetTop)") == before
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert choices.evaluate_all("els => els.every(e => e.offsetHeight >= 44)")
    if os.getenv("QUIZ_SCREENSHOTS"):
        page.screenshot(path=f"answer-{width}.png", animations="disabled")
    advance()
    for number in [4, 1]:
        choices.nth(number - 1).click()
        advance()
    expect(page.locator(".score")).to_have_text("67%")
    button("成績表を見る").click()
    page.locator("summary").click()
    expect(page.locator(".entry")).to_have_count(1)
    page.reload()
    page.locator(".weak").click()
    button("選択肢2番、22").click()
    advance()
    expect(page.locator("section")).to_contain_text("すべてクリア")
    assert not errors, errors
    page.close()
    print(f"PASS {width}x{height}")



def exercise_proximity(browser):
    """Real pointer input: near > middle > far; no hit-box or answer changes."""
    root = Path(__file__).resolve().parents[1]
    page = browser.new_page(viewport={"width": 1280, "height": 900}, offline=True,
                            reduced_motion="no-preference")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto((root / "index.html").as_uri())
    page.get_by_role("button", name="練習を始める", exact=True).click()
    mascot = page.get_by_role("button", name="ほしぐがちゃんと踊る")
    expect(mascot).to_be_visible()
    # All sprites share visual scale; the button retains its original dimensions.
    sprite_scale = lambda: float(mascot.evaluate("""e => {
        const sprite = [...e.children].find(c => !c.hidden);
        const value = getComputedStyle(sprite).scale;
        return value === 'none' ? '1' : value.split(' ')[0];
    }"""))
    box = mascot.bounding_box()
    assert box and box["width"] > 40
    floor = page.locator(".dance-floor").bounding_box()
    assert floor
    center_x, center_y = box["x"] + box["width"]/2, box["y"] + box["height"]/2
    page.mouse.move(floor["x"] + 5, center_y)
    page.wait_for_timeout(400)
    far = sprite_scale()
    page.mouse.move(center_x + box["width"] * .62, center_y)
    page.wait_for_timeout(420)
    middle = sprite_scale()
    page.mouse.move(center_x, center_y)
    page.wait_for_timeout(420)
    near = sprite_scale()
    assert 1 <= far < 1.015 < middle < near <= 1.101, (far,middle,near)
    assert middle > 1.035 and near > 1.09, (far,middle,near)
    assert mascot.bounding_box() == box, ("button bounds changed",box,mascot.bounding_box())
    if os.getenv("QUIZ_MOTION_SCREENSHOTS"):
        out = root/"docs"/"motion"
        out.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(out/"mascot-proximity.jpg"),type="jpeg",quality=86,
                        animations="disabled",full_page=True)
    page.mouse.move(2, 2)
    page.wait_for_timeout(75)
    settling = sprite_scale()
    assert 1.005 < settling < near, settling
    page.wait_for_timeout(400)
    assert sprite_scale() < 1.015
    page.mouse.move(center_x, center_y)
    page.wait_for_timeout(420)
    assert sprite_scale() > 1.09
    page.emulate_media(reduced_motion="reduce")
    assert sprite_scale() == 1
    expect(mascot).to_have_css("transform","none")
    page.mouse.move(center_x-3, center_y)
    page.wait_for_timeout(100)
    assert sprite_scale() == 1
    prior = mascot.get_attribute("data-pose")
    mascot.focus()
    page.keyboard.press("Space")
    assert mascot.get_attribute("data-pose") != prior
    page.locator("[data-choice]").first.click()
    expect(page.locator(".answer-feedback")).to_be_visible()
    assert not errors, errors
    page.close()
    print(f"PASS mascot motion: Gaussian far={far:.4f} middle={middle:.4f} near={near:.4f}; stable target, reduced motion and keyboard")

    touch = browser.new_page(viewport={"width":360,"height":800},offline=True,
                             has_touch=True,is_mobile=True,reduced_motion="no-preference")
    touch.goto((root/"index.html").as_uri())
    touch.get_by_role("button",name="練習を始める",exact=True).tap()
    button = touch.locator(".dancer")
    if button.is_hidden():
        # The app intentionally hides the dancer when long choices need the room.
        # Preserve that behavior; use a taller synthetic viewport to test touch.
        assert button.evaluate("e => e.style.getPropertyValue('--guga-proximity')") == ""
        top = touch.locator(".dance-floor").evaluate("e => e.getBoundingClientRect().top + scrollY")
        touch.set_viewport_size({"width":360,"height":max(1000,int(top)+220)})
    expect(button).to_be_visible()
    pose = button.get_attribute("data-pose")
    button.tap()
    assert button.get_attribute("data-pose") != pose
    assert button.evaluate("e => e.style.getPropertyValue('--guga-proximity')")=="" 
    touch.locator("[data-choice]").first.tap()
    expect(touch.locator(".answer-feedback")).to_be_visible()
    touch.close()
    print("PASS direct touch input without pointer-near effects")

if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("QUIZ_CHROMIUM"))
        exercise(browser, 360, 640)
        exercise(browser, 1280, 900)
        exercise_proximity(browser)
        browser.close()
