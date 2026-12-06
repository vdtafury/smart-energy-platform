import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from lib import *


def tier(y, label, note):
    out = [t(M, y, label, size=7.9, fill=MUT, w=700, ls=1.9)]
    x0 = M + len(label) * 5.0 + 12
    out.append(f'<line x1="{x0:.0f}" y1="{y-2.6:.1f}" x2="{x0+34:.0f}" y2="{y-2.6:.1f}" stroke="#C6D0D9"/>')
    if note:
        out.append(t(W - M, y - 1, note, size=7.9, fill=MUT, w=500, anchor="end"))
    return "".join(out)


def p3():
    b = []

    # ---- tier 1
    b.append(tier(206, "SOURCE", "outside the warehouse"))
    b.append(card(M, 222, 214, 86, "UCI household archive", None,
                  items=[("measured extract", "CC BY 4.0"), ("3,456 intervals", "one home")]))
    b.append(card(270, 222, 214, 86, "Simulated meter stream", None,
                  items=[("API ingest", "1 minute"), ("391 readings", "live batch")]))
    b.append(card(486, 222, 254, 86, "Operator actions", None,
                  items=[("acknowledge / resolve", "85 alerts"), ("synthetic", "illustrative")]))

    for x in (161, 377, 613):
        b.append(arrow(x, 308, x, 420, color="ink"))
    b.append(lab(169, 350, "one batch at a time", size=8.2, anchor="start"))

    # ---- tier 2
    b.append(tier(410, "INTEGRATION", "where trust is decided"))
    b.append(rect(M, 426, W - 2 * M, 132, fill=TINT, stroke=HAIR))
    chips = [("01", "Extract", "3,456 rows"), ("02", "Stage", "typed columns"),
             ("03", "Validate", "0 rejected"), ("04", "Load", "3,456 facts")]
    cx = M + 22
    for i, (n, name, sub) in enumerate(chips):
        b.append(rect(cx, 448, 128, 88, fill="#ffffff", stroke=HAIR))
        b.append(t(cx + 12, 468, n, size=7.8, fill=TEAL, w=700, mono=True, ls=1.2))
        b.append(t(cx + 12, 490, name, size=10.2, fill=INK, w=650))
        b.append(t(cx + 12, 508, sub, size=8.4, fill=MUT, w=500))
        if i < 3:
            b.append(arrow(cx + 132, 492, cx + 160, 492, color="ink"))
        cx += 164

    b.append(t(M + 22, 549, "Re-running the batch changes nothing — that is what idempotent means here.", size=8.2, fill=MUT))

    # ---- tier 3
    b.append(tier(600, "STORAGE", "what the doctor can query"))
    b.append(rect(M, 616, 470, 148, fill="#ffffff", stroke=HAIR))
    b.append(t(76, 642, "dw.* — the star", size=10.4, fill=INK, w=650))
    b.append(t(76, 660, "1 fact · 6 dimensions · 1,022.6984 kWh in the measured batch", size=8.4, fill=MUT))
    names_a = ["fact_energy_consumption", "dim_date", "dim_time", "dim_site"]
    names_b = ["dim_equipment", "dim_meter", "dim_tariff"]
    for i, nm in enumerate(names_a):
        b.append(t(76, 694 + i * 18, nm, size=8.3, fill=BODY if i else INK, w=600 if i == 0 else 500, mono=True))
    for i, nm in enumerate(names_b):
        b.append(t(280, 694 + i * 18, nm, size=8.3, fill=BODY, w=500, mono=True))

    b.append(rect(546, 616, 194, 148, fill="#ffffff", stroke=HAIR))
    b.append(t(566, 642, "dw.quarantine", size=10.4, fill=INK, w=650))
    b.append(t(566, 660, "what validation refused,", size=8.4, fill=MUT))
    b.append(t(566, 673, "kept with its reason", size=8.4, fill=MUT))
    b.append(t(566, 714, "45", size=26, fill=AMBER, w=750))
    b.append(t(608, 711, "rows, 10K batch", size=8.2, fill=MUT))
    b.append(t(566, 736, "0 in the measured batch", size=8.2, fill=MUT))

    for x in (300, 630):
        b.append(arrow(x, 766, x, 848, color="ink"))
    b.append(lab(308, 806, "read-only views", size=8.2, anchor="start"))

    # ---- tier 4
    b.append(tier(870, "CONSUMPTION", "three ways in, one source"))
    b.append(card(M, 886, 214, 74, "Power BI", "PBIP · 2 pages · 19 measures"))
    b.append(card(270, 886, 214, 74, "Site", "21 routes, server-rendered"))
    b.append(card(486, 886, 254, 74, "SQL and OLAP views", "9 analytical views"))

    b.append(tl(M, 986, ["Nothing is written back from the consumption tier. The only arrows are read arrows —",
                         "which is why a wrong chart can never become a wrong fact."],
                size=8.6, leading=14, fill=MUT))

    leg = legend(1042, [("box", "Layer boundary", "#B9C4CE"), ("proc", "ETL run", TEAL),
                        ("line", "Data movement", INK)])
    return page("DIAGRAM 03 · ARCHITECTURE", "Three tiers: source, integration, storage",
                ["The warehouse is not a database with a nicer name. It is the tier that takes untrusted input, "
                 "records what it refused, and only then lets anyone count."],
                "".join(b), legend=leg,
                foot="Smart Energy Platform · data warehouse architecture · task 2 and task 7",
                page_no="03")


if __name__ == "__main__":
    (pathlib.Path(__file__).resolve().parent.parent / "p3.svg").write_text(p3(), encoding="utf-8")
    print("p3 ok")
