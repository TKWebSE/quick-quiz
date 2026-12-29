"""Use the real Web Audio graph and check scheduling, not device volume."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("QUIZ_CHROMIUM"))
    page = browser.new_page(offline=True)
    page.goto((Path(__file__).resolve().parents[1] / "index.html").as_uri())
    speaker = page.locator(".speaker")
    page.locator(".volume input").press("ArrowRight")
    page.reload()
    expect(page.locator(".volume input")).to_have_value("26")
    page.locator(".dock .action").click()
    choices = page.locator("[data-choice]")
    choices.first.click()
    assert page.evaluate("!audioContext")
    for correct, count in [(True, 4), (False, 2), (None, 0)]:
        page.reload()
        if correct is True:
            speaker.click()
        if correct is None:
            page.evaluate("window.AudioContext = window.webkitAudioContext = undefined")
        page.locator(".dock .action").click()
        index = page.evaluate("quiz.questions[0].choices.indexOf(quiz.questions[0].answer)")
        target = choices.nth(index if correct else int(index == 0))
        active = target.evaluate("""button => {
          button.click(); button.click()
          const count = playing.size
          if(count) document.querySelector('.speaker').click()
          return count
        }""")
        assert active == count
        assert page.evaluate("playing.size === 0")
        expect(page.locator(".answer-feedback")).to_be_visible()
        if count:
            speaker.click()
    browser.close()
