"""Exit before/after an answer, cancel Back and protect completed history."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("QUIZ_CHROMIUM"))
    for width, height in [(360, 640), (1280, 900)]:
        page = browser.new_page(offline=True, has_touch=True, viewport=dict(width=width, height=height))
        page.goto((Path(__file__).resolve().parents[1] / "index.html").as_uri())
        page.evaluate("""quiz.questions.splice(0, quiz.questions.length,
          ...[1,2].map(id=>({id:String(id),subject:'試験',question:'問'+id,
            choices:['誤','正'],answer:'正',explanation:'説明'})))""")
        start = page.locator(".dock .action")
        leave = page.get_by_role("button", name="分野選択（ホーム）に戻る")
        start.click()
        page.once("dialog", lambda dialog: dialog.accept())
        leave.tap()
        expect(page.locator(".chosen")).to_be_focused()
        start.click()
        page.locator("[data-choice]").first.click()
        page.once("dialog", lambda dialog: dialog.dismiss())
        page.evaluate("history.back()")
        expect(page.locator(".answer-feedback")).to_be_visible()
        page.once("dialog", lambda dialog: dialog.accept())
        page.keyboard.press("Escape")
        expect(page.locator(".weak")).to_be_disabled()
        assert page.evaluate("historyRows.length") == 0
        start.click()
        page.locator("[data-choice]").first.click()
        page.wait_for_timeout(310)
        page.locator(".action").click()
        page.locator("[data-choice]").last.click()
        leave.click()
        expect(page.locator(".weak")).to_be_enabled()
        page.reload()
        page.locator(".dock .link").click()
        expect(page.locator(".entry")).to_have_count(1)
        print(width, "PASS")
        page.close()
    browser.close()
