import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from lib import *


def dim(x, y, name, items, accent="#C2CBD4"):
    h = 104
    out = [rect(x, y, 186, h, fill="#ffffff", stroke="#C2CBD4")]
    out.append(f'<rect x="{x}" y="{y}" width="3" height="{h}" fill="{accent}" opacity="0.55"/>')
    out.append(t(x + 14, y + 22, name, size=9.4, fill=INK, w=650, mono=True))
    out.append(f'<line x1="{x+14}" y1="{y+30}" x2="{x+172}" y2="{y+30}" stroke="{HAIR}"/>')
    for i, (col, kind) in enumerate(items):
        out.append(t(x + 14, y + 46 + i * 14, col, size=7.6, fill=BODY, w=500, mono=True))
        out.append(t(x + 172, y + 46 + i * 14, kind, size=7.0, fill=MUT, w=500, anchor="end", mono=True))
    return "".join(out)


def p5():
    b = []
    # dimensions
    b.append(dim(46, 246, "dim_date", [("date_key", "int PK"), ("full_date", "date"),
                                       ("month_name", "text"), ("year_num", "int")]))
    b.append(dim(46, 392, "dim_time", [("time_key", "int PK"), ("hour_num", "int"),
                                       ("day_period", "text"), ("is_peak_hour", "bool")]))
    b.append(dim(46, 538, "dim_site", [("site_key", "int PK"), ("site_code", "text"),
                                       ("city", "text"), ("region", "text")]))

    b.append(dim(562, 246, "dim_meter", [("meter_key", "int PK"), ("meter_code", "text"),
                                         ("meter_type", "text"), ("unit_of_measure", "text")]))
    b.append(dim(562, 392, "dim_tariff", [("tariff_key", "int PK"), ("tariff_code", "text"),
                                          ("rate_per_kwh", "numeric"), ("currency_code", "text")]))
    b.append(dim(562, 538, "dim_equipment", [("equipment_key", "int PK"), ("equipment_code", "text"),
                                             ("rated_power_kw", "numeric"), ("site_name", "text")]))

    # fact
    fx, fy, fw, fh = 268, 236, 258, 392
    b.append(f'<rect x="{fx}" y="{fy}" width="{fw}" height="{fh}" rx="2" fill="{TEAL}" opacity="0.045"/>')
    b.append(rect(fx, fy, fw, fh, fill="none", stroke=TEAL, sw=1.4))
    b.append(t(fx + 16, fy + 26, "fact_energy_consumption", size=9.6, fill=INK, w=700, mono=True))
    b.append(t(fx + 16, fy + 42, "one row per accepted interval", size=7.8, fill=MUT))

    b.append(f'<line x1="{fx+16}" y1="{fy+54}" x2="{fx+fw-16}" y2="{fy+54}" stroke="{HAIR}"/>')
    b.append(t(fx + 16, fy + 72, "FOREIGN KEYS", size=7.0, fill=MUT, w=700, ls=0.9))
    keys = ["date_key", "time_key", "site_key", "equipment_key", "meter_key", "tariff_key"]
    for i, k in enumerate(keys):
        col, row = i % 2, i // 2
        b.append(t(fx + 16 + col * 124, fy + 90 + row * 14, k, size=7.6, fill=BODY, mono=True))

    b.append(f'<line x1="{fx+16}" y1="{fy+140}" x2="{fx+fw-16}" y2="{fy+140}" stroke="{HAIR}"/>')
    b.append(t(fx + 16, fy + 158, "MEASURES", size=7.0, fill=MUT, w=700, ls=0.9))
    meas = [("energy_consumed_kwh", "numeric"), ("cost_amount_egp", "numeric"),
            ("power_w", "numeric"), ("voltage_v", "numeric"), ("current_a", "numeric")]
    for i, (m, ty) in enumerate(meas):
        b.append(t(fx + 16, fy + 176 + i * 15, m, size=7.6, fill=BODY, mono=True))
        b.append(t(fx + fw - 16, fy + 176 + i * 15, ty, size=7.0, fill=MUT, anchor="end", mono=True))

    b.append(f'<line x1="{fx+16}" y1="{fy+274}" x2="{fx+fw-16}" y2="{fy+274}" stroke="{HAIR}"/>')
    b.append(t(fx + 16, fy + 292, "DEGENERATE", size=7.0, fill=MUT, w=700, ls=0.9))
    b.append(t(fx + 16, fy + 308, "source_reading_id · batch_id", size=7.4, fill=BODY, mono=True))
    b.append(t(fx + 16, fy + 330, "traceability lives here,", size=7.4, fill=MUT))
    b.append(t(fx + 16, fy + 342, "not in a screenshot", size=7.4, fill=MUT))

    # connectors
    for y in (298, 444, 590):
        b.append(arrow(228, y, 266, y, color="teal", w=1.05))
        b.append(arrow(562, y, 528, y, color="teal", w=1.05))

    # grain plate
    b.append(rect(M, 690, W - 2 * M, 118, fill=TINT, stroke=HAIR))
    b.append(t(M + 24, 716, "GRAIN", size=7.2, fill=TEAL, w=700, ls=1.7))
    b.append(t(M + 24, 740, "One accepted interval", size=13.4, fill=INK, w=700))
    b.append(t(M + 24, 760, "meter × date × time × tariff × site × equipment", size=8.6, fill=MUT, mono=True))
    b.append(t(M + 24, 786, "3,456 source rows become 3,456 facts — the source grain and the fact grain are the same,", size=8.4, fill=BODY))
    b.append(t(M + 24, 800, "so nothing is silently aggregated on the way in.", size=8.4, fill=BODY))

    b.append(tl(M, 852, ["Change the grain and every number above it moves: a monthly fact would not let you say",
                         "which minute was the peak. That is the whole reason the fact is at interval level."],
                size=8.6, leading=14, fill=MUT))
    b.append(t(M, 896, "Six dimensions, one fact, and one rule: the fact carries keys, never descriptions.",
               size=8.6, fill=MUT))
    b.append(t(M, 926, "Quarantine sits beside the star, not inside it — a refused row is not a fact.",
               size=8.6, fill=MUT))

    leg = legend(1042, [("proc", "Fact table", TEAL), ("box", "Dimension table", "#C2CBD4"),
                        ("line", "Foreign key", TEAL)])
    return page("DIAGRAM 05 · MODEL", "The star: six dimensions around one fact",
                ["Every column here was checked against the live database, not drawn from memory.",
                 "The grain is written down because a star without a stated grain is a guess."],
                "".join(b), legend=leg,
                foot="Smart Energy Platform · dw.* star schema · grain stated on the fact",
                page_no="05")


if __name__ == "__main__":
    (pathlib.Path(__file__).resolve().parent.parent / "p5.svg").write_text(p5(), encoding="utf-8")
    print("p5 ok")
