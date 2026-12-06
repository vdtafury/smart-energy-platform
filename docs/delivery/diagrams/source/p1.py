import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from lib import *


def p1():
    b = []
    # external entities
    b.append(card(286, 214, 222, 76, "Smart meter", "interval source · simulated stream"))
    b.append(card(40, 466, 164, 94, "Site operator", None, items=["acknowledges alerts", "adds a reason code"]))
    b.append(card(590, 466, 164, 94, "Energy analyst", None, items=["filters by period", "reads the BI pages"]))

    # the system
    b.append(f'<rect x="286" y="420" width="222" height="186" rx="2" fill="{TEAL}" opacity="0.05"/>')
    b.append(rect(286, 420, 222, 186, fill="none", stroke=TEAL, sw=1.3))
    b.append(t(397, 462, "process 0", size=8, fill=TEAL, w=700, anchor="middle", ls=1.8))
    b.append(t(397, 492, "Smart Energy", size=15, fill=INK, w=750, anchor="middle"))
    b.append(t(397, 512, "Management System", size=15, fill=INK, w=750, anchor="middle"))
    b.append(f'<line x1="330" y1="532" x2="464" y2="532" stroke="{HAIR}"/>')
    b.append(t(397, 552, "API · warehouse · site", size=8.6, fill=MUT, w=500, anchor="middle"))
    b.append(t(397, 580, "one boundary", size=8, fill=MUT, w=500, anchor="middle", ls=1.2))

    # meter <-> system
    b.append(arrow(376, 290, 376, 418, color="ink"))
    b.append(arrow(418, 418, 418, 290, color="ink"))
    b.append(lab(368, 356, "Meter reading", size=8.8, anchor="end"))
    b.append(lab(426, 356, "Ingestion ack", size=8.8, anchor="start"))

    # operator <-> system
    b.append(arrow(204, 496, 284, 496, color="ink"))
    b.append(arrow(284, 534, 204, 534, color="ink"))
    b.append(lab(245, 490, "Alert action", size=8.4))
    b.append(lab(245, 550, "Alert status", size=8.4))

    # analyst <-> system
    b.append(arrow(510, 496, 588, 496, color="ink"))
    b.append(arrow(588, 534, 510, 534, color="ink"))
    b.append(lab(549, 490, "Query filter", size=8.4))
    b.append(lab(549, 550, "BI report", size=8.4))

    # rules strip
    y = 700
    b.append(f'<line x1="{M}" y1="{y}" x2="{W-M}" y2="{y}" stroke="{HAIR}"/>')
    cols = [
        (M, "Every arrow is a noun", "Meter reading, not “sends”."),
        (M + 232, "Two arrows for two-way", "Nothing is drawn as a double head."),
        (M + 464, "No entity talks to an entity", "All traffic crosses the boundary."),
    ]
    for x, head, sub in cols:
        b.append(t(x, y + 30, head, size=9.8, fill=INK, w=650))
        b.append(t(x, y + 47, sub, size=8.6, fill=MUT, w=450))

    # balance plate
    pb = 790
    b.append(rect(M, pb, W - 2 * M, 100, fill=TINT, stroke=HAIR))
    b.append(t(M + 24, pb + 34, "3 in", size=17, fill=TEAL, w=750))
    b.append(t(M + 24, pb + 54, "Meter reading · Alert action · Query filter", size=8.4, fill=MUT))
    b.append(t(M + 24, pb + 78, "the balancing baseline", size=8, fill=MUT, w=650, ls=1.3))
    b.append(f'<line x1="{W/2:.0f}" y1="{pb+18}" x2="{W/2:.0f}" y2="{pb+82}" stroke="{HAIR}"/>')
    b.append(t(W / 2 + 24, pb + 34, "3 out", size=17, fill=TEAL, w=750))
    b.append(t(W / 2 + 24, pb + 54, "Ingestion ack · Alert status · BI report", size=8.4, fill=MUT))
    b.append(t(W / 2 + 24, pb + 78, "the same three, one level down", size=8, fill=MUT, w=650, ls=1.3))

    b.append(t(M, 960, "Read this before the level-0 diagram", size=9.4, fill=INK, w=650))
    b.append(tl(M, 978, ["Everything inside process 0 is expanded on the next page. If a flow appears there that does not",
                         "appear here, the two diagrams disagree — and the disagreement is the finding."],
                size=8.7, leading=13.5, fill=MUT))

    leg = legend(1042, [("box", "External entity", MUT), ("proc", "Process", TEAL),
                        ("line", "Data flow, named by its content", INK)])
    return page("DIAGRAM 01 · CONTEXT", "Who talks to the system, and what crosses the line",
                ["The whole platform as one process, with the three parties that exchange data with it. "
                 "Nothing inside is visible at this level — that is the point."],
                "".join(b), legend=leg,
                foot="Smart Energy Platform · data warehouse submission · context DFD (process 0)",
                page_no="01")


if __name__ == "__main__":
    svg = p1()
    (pathlib.Path(__file__).resolve().parent.parent / "p1.svg").write_text(svg, encoding="utf-8")
    print("p1 written", len(svg))
