"""Exercise the exact staged web resources with a synthetic course on Linux."""
from pathlib import Path
import os
import subprocess
from tempfile import TemporaryDirectory
from playwright.sync_api import expect, sync_playwright

IOS = Path(__file__).resolve().parent
with TemporaryDirectory() as folder, sync_playwright() as pw:
    root = Path(folder) / "Quiz"
    subprocess.run(["sh", IOS / "bundle.sh", root], check=True)
    for name in ["index.html", "app.js", "quiz.js"]:
        assert (root / name).read_bytes() == (IOS.parent / name).read_bytes()
    (root / "quiz.js").write_text("""window.quiz={
        id:'ios-test',title:'テスト',color:'#5135cf',questions:[
          {id:'1',subject:'加算',question:'1+1',choices:['1','2'],answer:'2',explanation:'説明'}
        ]}""")
    browser = pw.chromium.launch(executable_path=os.getenv("QUIZ_CHROMIUM"))
    page = browser.new_page(offline=True, is_mobile=True, has_touch=True,
                            viewport={"width": 390, "height": 844})
    page.goto((root / "index.html").as_uri())
    page.locator(".dock .action").tap()
    page.locator("[data-choice]").first.tap()
    expect(page.locator(".answer-feedback")).to_contain_text("説明")
    page.wait_for_function("document.querySelector('.scene img').naturalWidth > 0")
    page.reload()
    page.locator(".weak").tap()
    page.locator("[data-choice]").last.tap()
    page.wait_for_timeout(310)
    page.locator(".action").tap()
    expect(page.locator("section")).to_contain_text("すべてクリア")
    page.locator(".action").tap()
    expect(page.locator(".entry")).to_have_count(2)
    browser.close()
