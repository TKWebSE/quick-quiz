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


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("QUIZ_CHROMIUM"))
        exercise(browser, 360, 640)
        exercise(browser, 1280, 900)
        browser.close()
