
from pathlib import Path
import re
import hashlib
import subprocess

ROOT = Path(__file__).resolve().parent.parent

HTML = ROOT / "index.html"
CSS = ROOT / "src/styles/legacy.css"
JS = ROOT / "src/legacy.js"


def digest(content):
    return hashlib.sha256(content.encode("utf-8")).hexdigest()


source = HTML.read_text(encoding="utf-8")

styles = list(re.finditer(
    r"<style\s*>(.*?)</style\s*>",
    source,
    re.DOTALL | re.IGNORECASE,
))

scripts = list(re.finditer(
    r"<script\s*>(.*?)</script\s*>",
    source,
    re.DOTALL | re.IGNORECASE,
))

if len(styles) != 1 or len(scripts) != 1:
    raise SystemExit(
        "ERROR: Expected exactly one inline style and script."
    )

if CSS.exists() or JS.exists():
    raise SystemExit(
        "ERROR: Destination files already exist."
    )

css = styles[0].group(1)
js = scripts[0].group(1)

css_tag = '<link rel="stylesheet" href="/src/styles/legacy.css">'
js_tag = '<script type="module" src="/src/legacy.js"></script>'

html = source

for match, replacement in sorted(
    [(styles[0], css_tag), (scripts[0], js_tag)],
    key=lambda item: item[0].start(),
    reverse=True,
):
    html = (
        html[:match.start()]
        + replacement
        + html[match.end():]
    )

# Verify that the transformation is reversible.
restored = html.replace(
    css_tag, styles[0].group(0), 1
).replace(
    js_tag, scripts[0].group(0), 1
)

if restored != source:
    raise SystemExit("ERROR: Source integrity check failed.")

# Validate JavaScript before modifying project files.
subprocess.run(
    ["node", "--input-type=module", "--check"],
    input=js,
    text=True,
    check=True,
)

CSS.parent.mkdir(parents=True, exist_ok=True)
JS.parent.mkdir(parents=True, exist_ok=True)

CSS.write_text(css, encoding="utf-8")
JS.write_text(js, encoding="utf-8")

assert CSS.read_text(encoding="utf-8") == css
assert JS.read_text(encoding="utf-8") == js

HTML.write_text(html, encoding="utf-8")

print()
print("=" * 56)
print(" STUDENT SPACE v11 — MONOLITH MIGRATION")
print("=" * 56)

for path in (HTML, CSS, JS):
    content = path.read_text(encoding="utf-8")
    print(
        f"[ OK ] {path.relative_to(ROOT)}"
        f" | {len(content.splitlines())} lines"
        f" | {path.stat().st_size:,} bytes"
    )

print()
print("[ OK ] Original source integrity verified")
print("[ OK ] CSS content preserved")
print("[ OK ] JavaScript content preserved")
print("[ OK ] JavaScript syntax validated")
print()
print("Original SHA256:", digest(source))
print("CSS SHA256:     ", digest(css))
print("JS SHA256:      ", digest(js))
print()
print("Migration completed.")
