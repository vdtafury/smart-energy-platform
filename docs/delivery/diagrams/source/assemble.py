import pathlib, re

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent
order = ["p0", "p1", "p2", "p3", "p4", "p5", "p6"]
css = """
@font-face{font-family:Manrope;src:url('../../../presentation/node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2') format('woff2');font-weight:200 800;font-style:normal;}
@page{size:A4;margin:0}
*{margin:0;padding:0;box-sizing:border-box}
html,body{background:#fff}
.page{width:210mm;height:297mm;overflow:hidden;page-break-after:always;break-after:page}
.page:last-child{page-break-after:auto;break-after:auto}
svg{display:block;width:210mm;height:297mm}
"""
parts = []
for name in order:
    svg = (OUT / f"{name}.svg").read_text(encoding="utf-8")
    svg = re.sub(r'<\?xml[^>]*\?>', '', svg)
    parts.append(f'<div class="page">{svg}</div>')

html = ("<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">"
        "<title>Smart Energy Platform - diagrams</title>"
        f"<style>{css}</style></head><body>{''.join(parts)}</body></html>")
(OUT / "diagrams.html").write_text(html, encoding="utf-8")
print("wrote", OUT / "diagrams.html")
