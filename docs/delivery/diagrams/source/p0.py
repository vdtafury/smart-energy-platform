import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from lib import *


def p0():
    b = [f'<rect width="{W}" height="{H}" fill="#ffffff"/>']
    b.append(t(M, 132, "SMART ENERGY PLATFORM", size=8.6, fill=MUT, w=700, ls=2.4))
    b.append(t(M, 152, "DATA WAREHOUSE · SUBMISSION MATERIAL", size=8.6, fill=MUT, w=500, ls=2.0))
    b.append(f'<line x1="{M}" y1="176" x2="{M+70}" y2="176" stroke="{TEAL}" stroke-width="2"/>')

    b.append(t(M, 262, "The diagrams", size=44, fill=INK, w=750))
    b.append(tl(M, 300, ["Six pictures, each answering a question that is slower to answer in prose: who is",
                         "outside the system, what happens inside it, where the data is stored, what one run",
                         "counted, how the star is shaped, and where a single number comes from."],
                size=10.4, leading=17.5, fill=BODY))

    rows = [
        ("01", "Context", "The system as one box, and the three parties that exchange data with it.", "2"),
        ("02", "Level 0", "Four processes and two stores — the same six flows, one level down.", "3"),
        ("03", "Architecture", "Source, integration, storage — and why nothing is written back.", "4"),
        ("04", "The run", "One measured batch, counted at five gates, with a second batch for scale.", "5"),
        ("05", "The model", "One fact at interval grain, six dimensions, and a stated grain.", "6"),
        ("06", "Traceability", "One value, followed from the archive row to the number on the page.", "7"),
    ]
    y = 452
    for n, name, desc, pg in rows:
        b.append(f'<line x1="{M}" y1="{y-20}" x2="{W-M}" y2="{y-20}" stroke={chr(34)}{HAIR}{chr(34)}/>')
        b.append(t(M, y + 6, n, size=8.8, fill=TEAL, w=700, mono=True, ls=1.2))
        b.append(t(M + 46, y + 6, name, size=13.2, fill=INK, w=650))
        b.append(t(M + 212, y + 6, desc, size=9.0, fill=BODY))
        b.append(t(W - M, y + 6, pg, size=9.0, fill=MUT, w=600, anchor="end"))
        y += 66
    b.append(f'<line x1="{M}" y1="{y-20}" x2="{W-M}" y2="{y-20}" stroke="{HAIR}"/>')

    b.append(tl(M, 902, ["Every number on these pages was read from the running database on 3 December 2026 and matches",
                         "the final report and the presentation deck. Where a figure is illustrative — operator actions,",
                         "the two-batch comparison — the page says so instead of letting it pass as measured."],
                size=8.9, leading=14.5, fill=MUT))
    b.append(f'<line x1="{M}" y1="{H-64}" x2="{W-M}" y2="{H-64}" stroke="{HAIR}"/>')
    b.append(t(M, H - 46, "Smart Energy Platform · diagram set · 2026-12-03", size=8.2, fill=MUT, w=500))
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{defs()}{"".join(b)}</svg>'


if __name__ == "__main__":
    (pathlib.Path(__file__).resolve().parent.parent / "p0.svg").write_text(p0(), encoding="utf-8")
    print("p0 ok")
