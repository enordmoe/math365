"""Inline common.css and common.js into each applet, so every published page is one self-contained file.
Usage (from the repo root):  python3 applets/_src/build.py
Edit the files in applets/_src, never the built pages in applets/."""
from pathlib import Path
src = Path(__file__).resolve().parent
css, js, shell = ((src / f).read_text() for f in ("common.css", "common.js", "shell.html"))
(src.parent / "index.html").write_text((src / "index.page.html").read_text().replace("{{CSS}}", css))
for f in sorted(src.glob("*.body.html")):
    head, body, below, script = f.read_text().split("<!--SPLIT-->")
    meta = dict(l.split(":", 1) for l in head.strip().splitlines())
    out = shell
    for k, v in {"TITLE": meta["title"].strip(), "SECTION": meta["section"].strip(), "LEDE": meta["lede"].strip(),
                 "CSS": css, "BODY": body, "BELOW": below, "JS": js + script}.items():
        out = out.replace("{{" + k + "}}", v)
    name = f.name.replace(".body", "")
    (src.parent / name).write_text(out)
    print(name, len(out) // 1024, "KB")
