"""Exercise the current course and an independent fixture in a fresh offline browser context per viewport."""
import os
import shutil
from tempfile import TemporaryDirectory
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]


def exercise(browser, width, height, root):
    mobile = width == 360
    page = browser.new_page(
        viewport={"width": width, "height": height},
        offline=True, has_touch=mobile, is_mobile=mobile,
        reduced_motion="reduce" if mobile else "no-preference",
    )
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto((root / "index.html").as_uri())

    def button(name):
        return page.get_by_role("button", name=name, exact=True)

    def advance():
        page.wait_for_timeout(310)  # App ignores accidental taps for 260 ms.
        page.locator(".action").click()

    if root == ROOT:
        # Smoke test only. No assumptions about the course or its answer key.
        button("練習を始める").click()
        choices = page.locator("[data-choice]")
        assert choices.count() >= 2
        choices.first.click()
        expect(page.locator(".answer-feedback h2")).to_be_visible()
        expect(page.locator("button.good")).to_have_count(1)
        expect(choices.first).to_be_disabled()
        assert not errors, errors
        page.close()
        print(f"PASS course {width}x{height}")
        return

    page.locator(".subjects button").filter(has_text="計算").click()
    button("練習を始める").click()
    choices = page.locator("[data-choice]")
    for i, value in enumerate(["4", "5", "6", "7"], 1):
        expect(choices.nth(i - 1)).to_have_accessible_name(f"選択肢{i}番、{value}")
    before = choices.evaluate_all("els => els.map(e => e.offsetTop)")
    first = button("選択肢1番、4")
    first.tap() if mobile else first.click()
    for label, style, symbol in [
        ("不正解、選択肢1番、4", "dashed", "×"),
        ("正解、選択肢2番、5", "solid", "✓"),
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
        expect(page.locator(".answer-feedback")).to_have_attribute("data-correct", "true")
        advance()
    expect(page.locator(".score")).to_have_text("67%")
    button("成績表を見る").click()
    page.locator("summary").click()
    expect(page.locator(".entry")).to_have_count(1)
    page.reload()
    page.locator(".weak").click()
    button("選択肢2番、5").click()
    advance()
    expect(page.locator("section")).to_contain_text("すべてクリア")
    assert not errors, errors
    page.close()
    print(f"PASS fixture {width}x{height}")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("QUIZ_CHROMIUM"))
        with TemporaryDirectory() as temp:
            root = Path(temp)
            for name in ("index.html", "app.js"):
                shutil.copyfile(ROOT / name, root / name)
            shutil.copytree(ROOT / "mascot", root / "mascot")
            shutil.copyfile(ROOT / "tests/fixture.js", root / "quiz.js")
            for width, height in [(360, 640), (1280, 900)]:
                exercise(browser, width, height, ROOT)
                exercise(browser, width, height, root)
        browser.close()
