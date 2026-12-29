"""Check default mute, keyboard use and persistence in an isolated profile."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("QUIZ_CHROMIUM"))
    page = browser.new_page(offline=True, viewport={"width": 360, "height": 640})
    page.goto((Path(__file__).resolve().parents[1] / "index.html").as_uri())
    speaker = page.get_by_role("button", name="アプリの音")
    expect(speaker).to_have_attribute("aria-pressed", "false")
    speaker.press("Space")
    page.reload()
    expect(speaker).to_have_attribute("aria-pressed", "true")
    page.locator(".dock .link").click()
    expect(speaker).to_be_visible()
    page.locator(".dock .action").click()
    page.locator(".dock .action").click()
    page.locator("[data-choice]").first.click()
    page.evaluate("window.addEventListener('quizmute', () => window.stoppedSound=true)")
    speaker.click()
    assert page.evaluate("window.stoppedSound")
    page.reload()
    expect(speaker).to_have_attribute("aria-pressed", "false")
    browser.close()
