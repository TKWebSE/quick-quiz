"""Prepare a standalone static site. No deployment or external dependencies."""
from hashlib import sha256
import json
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory

WEB = Path(__file__).resolve().parent
ROOT = WEB.parent


def build(output):
    # Publish a clean directory to avoid leaking stale or unrelated files.
    if output.exists():
        raise FileExistsError(f"Choose an empty destination (path must not exist): {output}")
    output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=output.parent) as temp:
        site = Path(temp) / "site"
        site.mkdir()
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        html = html.replace("<title>", '<link rel="manifest" href="./manifest.webmanifest">\n<title>', 1)
        html = html.replace("</html>", """<script>
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js', {updateViaCache:'none'})
    .catch(error => console.warn('オフライン保存に失敗しました', error))
}
</script></html>""")
        (site / "index.html").write_text(html, encoding="utf-8")
        mascot = ROOT / "mascot/hoshiguga"
        for source in [ROOT / "app.js", ROOT / "quiz.js", mascot / "guga-motion.css",
                       *sorted((mascot / "assets").glob("*.png"))]:
            path = site / source.relative_to(ROOT)
            path.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, path)
        shutil.copyfile(WEB / "manifest.webmanifest", site / "manifest.webmanifest")
        worker = (WEB / "worker.js").read_bytes()
        digest = sha256(worker)
        files = []
        for path in sorted(site.rglob("*")):
            if path.is_file():
                files.append(path.relative_to(site).as_posix())
                digest.update(files[-1].encode())
                digest.update(sha256(path.read_bytes()).digest())
        header = f"const VERSION='{digest.hexdigest()}', FILES={json.dumps(files)};\n"
        (site / "sw.js").write_bytes(header.encode() + worker)
        site.rename(output)


if __name__ == "__main__":
    import sys
    build(Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "build/web")
