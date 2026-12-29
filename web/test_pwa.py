"""Loopback only. Test a subdirectory URL, then take the browser offline."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import expect, sync_playwright
from build import build


with TemporaryDirectory() as temp, sync_playwright() as pw:
    site = Path(temp) / "quiz"
    build(site)
    assert not (site / "android").exists()
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=temp))
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.getenv("QUIZ_CHROMIUM"))
    url = f"http://127.0.0.1:{server.server_port}/quiz/"
    for width, height in [(360, 640), (1280, 900)]:
        page = browser.new_context(viewport=dict(width=width, height=height)).new_page()
        page.goto(url)
        page.wait_for_function("!!navigator.serviceWorker.controller")
        page.evaluate("localStorage.setItem('history-test','kept')")
        page.context.set_offline(True)
        page.reload()
        assert page.evaluate("localStorage.getItem('history-test')") == "kept"
        page.locator(".dock .action").click()
        page.locator("[data-choice]").first.click()
        expect(page.locator(".answer-feedback")).to_be_visible()
        page.wait_for_function("document.querySelector('.scene img').naturalWidth > 0")
        page.context.set_offline(False)
        old = page.evaluate("caches.keys()")
        # Exercise a waiting update without activating it over an active quiz.
        worker = (site / "sw.js").read_text().replace("const VERSION='", f"const VERSION='{width}")
        (site / "sw.js").write_text(worker)
        page.evaluate("async () => (await navigator.serviceWorker.ready).update().then(() => true)")
        page.wait_for_function("async () => !!(await navigator.serviceWorker.ready).waiting")
        context = page.context
        other = context.new_page()
        page.close()
        other.goto(url)
        other.wait_for_function("!!navigator.serviceWorker.controller")
        other.wait_for_function("async old => (await caches.keys()).every(k => !old.includes(k))", arg=old)
        assert other.evaluate("localStorage.getItem('history-test')") == "kept"
        print(width, "offline and update PASS")
        other.close()
        context.close()
    browser.close()
    server.shutdown()
    server.server_close()
