import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from lib import *


def step(y, n, label, title, subs, state, accent=TEAL, mono_title=True):
    out = []
    out.append(rect(132, y, 606, 96, fill="#ffffff", stroke=HAIR))
    out.append(f'<rect x="132" y="{y}" width="3" height="96" fill="{accent}" opacity="0.5"/>')
    out.append(t(152, y + 22, label, size=7.2, fill=MUT, w=700, ls=1.7))
    out.append(t(152, y + 44, title, size=9.2, fill=INK, w=650, mono=mono_title))
    out.append(tl(152, y + 62, subs, size=8.2, leading=12.5, fill=BODY))
    out.append(t(720, y + 22, state, size=7.6, fill=accent, w=700, anchor="end", ls=1.4))
    out.append(t(84, y + 50, n, size=8.6, fill=MUT, w=700, anchor="end", mono=True))
    return "".join(out)


def p6():
    b = []
    ys = [236, 378, 520, 662, 804]
    b.append(f'<line x1="100" y1="{ys[0]+48}" x2="100" y2="{ys[-1]+48}" stroke="#C6D0D9" stroke-width="1"/>')
    for y in ys:
        b.append(f'<circle cx="100" cy="{y+48}" r="4" fill="#ffffff" stroke="{TEAL}" stroke-width="1.4"/>')
        b.append(f'<circle cx="100" cy="{y+48}" r="1.6" fill="{TEAL}"/>')

    b.append(step(ys[0], "01", "SOURCE ROW", "UCI-20061216T162700Z-MAIN",
                  ["5,388 W · 233.74 V · 23 A at 16:27 UTC",
                   "a real household interval from the UCI archive"], "raw"))
    b.append(step(ys[1], "02", "OPERATIONAL STORE", "op.readings · reading_id 30",
                  ["committed at 17:27 Paris time",
                   "the ingestion acknowledgement is sent after the commit, never before"], "persisted"))
    b.append(step(ys[2], "03", "WAREHOUSE", "dw.fact_energy_consumption · energy_fact_key 44",
                  ["keys 20061216 / 1627 / 4 / 11 / 11 / 3",
                   "six foreign keys, one batch id — the row can be found again"], "keyed"))
    b.append(step(ys[3], "04", "MEASURE", "0.0898 kWh",
                  ["5.388 kW × 1/60 h",
                   "the division happens once, in SQL, not in a slide"], "computed"))
    b.append(step(ys[4], "05", "PRESENTED", "the same 0.0898, on the card and on the site",
                  ["traced reading panel and the BI visual read the same measure",
                   "and both point back to reading 30"], "reported"))

    b.append(tl(M, 952, ["Same value at every step. What changes is identity: raw text, a committed row, a key,",
                         "a measure, a caption. Nothing is copied by hand anywhere along the route."],
                size=8.6, leading=14, fill=MUT))

    leg = legend(1042, [("line", "Route back to the origin", TEAL), ("box", "Step, in order", "#C6D0D9")])
    return page("DIAGRAM 06 · TRACEABILITY", "Every number has a route back to its origin",
                ["This is the diagram to draw if the doctor asks one question only: where does that number come from?",
                 "Five steps, and each one can be run again in front of him."],
                "".join(b), legend=leg,
                foot="Smart Energy Platform · traceability of one reported value",
                page_no="06")


if __name__ == "__main__":
    (pathlib.Path(__file__).resolve().parent.parent / "p6.svg").write_text(p6(), encoding="utf-8")
    print("p6 ok")
