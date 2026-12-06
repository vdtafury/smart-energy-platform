import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from lib import *


def row(b, y, num, gate, desc, value, unit, note, accent=INK):
    b.append(f'<line x1="{M}" y1="{y}" x2="{W-M}" y2="{y}" stroke="{HAIR}"/>')
    b.append(t(M, y + 30, num, size=8.4, fill=MUT, w=700, mono=True, ls=1.4))
    b.append(t(M + 40, y + 32, gate, size=13.4, fill=INK, w=700))
    b.append(t(M + 40, y + 52, desc, size=8.6, fill=MUT))
    b.append(t(452, y + 40, value, size=25, fill=accent, w=700, anchor="end"))
    b.append(t(452, y + 56, unit, size=7.8, fill=MUT, w=500, anchor="end", ls=0.6))
    b.append(tl(500, y + 30, note, size=8.3, leading=13, fill=BODY))


def p4():
    b = []
    y = 214
    steps = [
        ("01", "Extract", "rows read from the archive extract, as published", "3,456", "rows",
         ["one household, one day", "16 Dec 2006, 1-minute intervals"]),
        ("02", "Stage", "cast to typed columns; nothing is dropped yet", "3,456", "rows",
         ["timestamps parsed, units fixed", "no business rule applied"]),
        ("03", "Validate", "unit, timestamp, range 0–20 kW, duplicate key", "0", "rejected of 3,456",
         ["every row passed", "no silent correction"]),
        ("04", "Load", "dimensions first, then the fact table", "3,456", "facts",
         ["6 dimension rows touched", "batch id stamped on every row"]),
        ("05", "Reconcile", "source count and kWh against loaded count and kWh", "0.0000", "difference",
         ["3,456 = 3,456", "1,022.6984 = 1,022.6984 kWh · MATCHED"]),
    ]
    for i, (n, gate, desc, val, unit, note) in enumerate(steps):
        row(b, y + i * 108, n, gate, desc, val, unit, note, accent=TEAL if i == 4 else INK)

    b.append(f'<line x1="{M}" y1="{y+5*108}" x2="{W-M}" y2="{y+5*108}" stroke="{HAIR}"/>')

    # second batch panel
    py = 800
    b.append(rect(M, py, W - 2 * M, 128, fill=TINT, stroke=HAIR))
    b.append(t(M + 24, py + 26, "The same ladder on a bigger batch", size=9.6, fill=INK, w=650))
    b.append(t(M + 24, py + 42, "DW-LOCAL-10K-20261203-A · ten thousand synthetic intervals", size=8.2, fill=MUT))

    stats = [("10,605", "read"), ("10,560", "loaded"), ("45", "quarantined"), ("66,107.81", "kWh"), ("167,075.49", "EGP")]
    x = M + 24
    for i, (v, u) in enumerate(stats):
        b.append(t(x, py + 78, v, size=15, fill=INK if i != 2 else AMBER, w=700))
        b.append(t(x, py + 94, u, size=7.6, fill=MUT, w=500, ls=0.8))
        x += 134 if i < 2 else 128

    b.append(tl(M, 962, ["The first batch proves the pipeline works on real data; the second proves it scales and that it",
                         "refuses what it should refuse. Neither number is an estimate — both were produced by a run."],
                size=8.6, leading=14, fill=MUT))

    leg = legend(1042, [("line", "One gate per row, in execution order", INK)])
    return page("DIAGRAM 04 · THE RUN", "One batch, counted at every gate",
                ["Measured archive batch ETL-REAL-ARCHIVE-FULL-001. Five gates, five numbers, and not one of them "
                 "is rounded up to look better."],
                "".join(b), legend=leg,
                foot="Smart Energy Platform · ETL run ledger · measured archive extract",
                page_no="04")


if __name__ == "__main__":
    (pathlib.Path(__file__).resolve().parent.parent / "p4.svg").write_text(p4(), encoding="utf-8")
    print("p4 ok")
