import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from lib import *

E = dict(fill=TINT, stroke="#B9C4CE")


def p2():
    b = []
    # entities
    b.append(card(30, 230, 160, 72, "Smart meter", "one interval at a time", fill=TINT))
    b.append(card(30, 402, 160, 72, "Site operator", "acts on an alert", fill=TINT))
    b.append(card(540, 812, 200, 72, "Energy analyst", "asks the question", fill=TINT))

    # processes
    b.append(proc(270, 226, 172, 80, "1.0", "Ingest and validate", "reject what cannot be trusted"))
    b.append(proc(270, 398, 172, 80, "2.0", "Evaluate rules", "open and track alerts"))
    b.append(proc(270, 610, 172, 80, "3.0", "Transform and load", "quarantine, then reconcile"))
    b.append(proc(270, 800, 172, 80, "4.0", "Serve OLAP", "views, cost, peak share"))

    # stores
    b.append(store(540, 372, 200, 100, "D1", "op.* — operational", "readings, events, alerts"))
    b.append(store(540, 596, 200, 100, "D2", "dw.* — warehouse", "star schema, quarantine"))

    # meter -> P1
    b.append(arrow(190, 254, 268, 254, color="ink"))
    b.append(arrow(268, 278, 190, 278, color="ink"))
    b.append(lab(229, 247, "Meter reading", size=8.2))
    b.append(lab(229, 292, "Ingestion ack", size=8.2))

    # P1 -> P2
    b.append(arrow(356, 306, 356, 396, color="ink"))
    b.append(lab(364, 356, "Validated reading", size=8.4, anchor="start"))

    # P1 -> D1 (elbow above)
    b.append(poly([(442, 244), (504, 244), (504, 396), (538, 396)], color="ink"))
    b.append(t(448, 234, "Accepted reading", size=8.2, fill=MUT, w=600))

    # P2 <-> D1
    b.append(arrow(442, 418, 538, 418, color="ink"))
    b.append(lab(490, 410, "Alert record", size=8.2))
    b.append(arrow(538, 452, 442, 452, color="ink"))
    b.append(lab(490, 468, "Recent meter history", size=8.2))

    # operator <-> P2
    b.append(arrow(190, 420, 268, 420, color="ink"))
    b.append(arrow(268, 452, 190, 452, color="ink"))
    b.append(lab(229, 413, "Alert action", size=8.2))
    b.append(lab(229, 467, "Alert status", size=8.2))

    # D1 -> P3
    b.append(arrow(560, 472, 446, 630, color="ink"))
    b.append(lab(524, 560, "Incremental reading batch", size=8.2, anchor="start"))

    # P3 -> D2
    b.append(arrow(442, 640, 538, 640, color="ink"))
    b.append(tl(492, 658, ["Fact and quarantine", "records"], size=7.8, leading=10, fill=MUT, anchor="middle"))

    # D2 -> P4 (elbow above P4)
    b.append(poly([(600, 696), (600, 748), (356, 748), (356, 796)], color="ink"))
    b.append(lab(478, 740, "OLAP analytical views", size=8.2))

    # P4 <-> analyst
    b.append(arrow(442, 830, 538, 830, color="ink"))
    b.append(arrow(538, 862, 442, 862, color="ink"))
    b.append(lab(490, 823, "BI report", size=8.2))
    b.append(lab(490, 878, "Query filter", size=8.2))

    # foot note
    b.append(t(M, 940, "Every process has an input and an output; every store is written and read through two separate arrows.",
                size=8.7, fill=MUT))
    b.append(t(M, 960, "Four verb processes and two noun stores — the level below the single box on page 1.",
                size=8.7, fill=MUT))

    leg = legend(1030, [("box", "External entity", MUT), ("proc", "Numbered process", TEAL),
                        ("box", "Data store", "#B9C4CE"), ("line", "Data flow", INK)])
    return page("DIAGRAM 02 · LEVEL 0", "Inside the boundary: four processes, two stores",
                ["Each numbered process is a verb — it does something to the data. Each store is a noun — it holds it.",
                 "Nothing enters or leaves this picture except the six flows you saw on page 1."],
                "".join(b), legend=leg,
                foot="Smart Energy Platform · level-0 DFD · balanced 3 in / 3 out with page 1",
                page_no="02")


if __name__ == "__main__":
    (pathlib.Path(__file__).resolve().parent.parent / "p2.svg").write_text(p2(), encoding="utf-8")
    print("p2 ok")
