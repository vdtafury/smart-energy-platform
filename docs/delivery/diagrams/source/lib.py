import math, html, pathlib

W, H = 794, 1123
M = 54

INK = "#121A22"
BODY = "#46535F"
MUT = "#7A8896"
HAIR = "#D9E1E8"
TINT = "#F5F8FA"
TEAL = "#0E6B62"
AMBER = "#A85B08"
BLUE = "#2B5BA8"
FM = "Manrope, system-ui, sans-serif"
FMONO = "'DejaVu Sans Mono', ui-monospace, monospace"


def esc(s):
    return html.escape(str(s), quote=False)


def t(x, y, s, size=10, fill=BODY, w=500, anchor="start", ls=0, mono=False, op=1, style=""):
    fam = FMONO if mono else FM
    extra = f' letter-spacing="{ls}"' if ls else ""
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-family="{fam}" font-size="{size}" '
            f'font-weight="{w}" fill="{fill}" text-anchor="{anchor}" opacity="{op}"{extra}{style}>{esc(s)}</text>')


def tl(x, y, lines, size=9.2, leading=13, fill=MUT, w=500, anchor="start", mono=False):
    return "".join(t(x, y + i * leading, s, size=size, fill=fill, w=w, anchor=anchor, mono=mono)
                   for i, s in enumerate(lines))


def halo():
    return ' paint-order="stroke" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"'


def lab(x, y, s, size=8.8, fill=MUT, anchor="middle", w=600, op=1):
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-family="{FM}" font-size="{size}" font-weight="{w}" '
            f'fill="{fill}" text-anchor="{anchor}" opacity="{op}"{halo()}>{esc(s)}</text>')


def rect(x, y, w, h, fill="#ffffff", stroke=HAIR, r=2, sw=1, dash=None, op=1):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return (f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{r}" fill="{fill}" '
            f'stroke="{stroke}" stroke-width="{sw}" opacity="{op}"{d}/>')


def card(x, y, w, h, title=None, sub=None, accent=None, fill="#ffffff", dash=None,
         title_size=10.6, sub_size=8.9, items=None, item_size=8.4, item_lead=12.4, pad=12):
    out = [rect(x, y, w, h, fill=fill, dash=dash)]
    if accent:
        out.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="2.4" height="{h:.1f}" rx="1" fill="{accent}"/>')
    cy = y + pad + 6
    if title:
        out.append(t(x + pad + 4, cy, title, size=title_size, fill=INK, w=650))
        cy += 13
    if sub:
        out.append(t(x + pad + 4, cy + 2, sub, size=sub_size, fill=MUT, w=500))
        cy += 12
    if items:
        cy += 2
        for it in items:
            if isinstance(it, tuple):
                out.append(t(x + pad + 4, cy + 5, it[0], size=item_size, fill=BODY, w=500))
                out.append(t(x + w - pad - 4, cy + 5, it[1], size=item_size, fill=MUT, w=500, anchor="end", mono=True))
            else:
                out.append(t(x + pad + 4, cy + 5, it, size=item_size, fill=BODY, w=500, mono=False))
            cy += item_lead
    return "".join(out)


MARK = {"ink": INK, "teal": TEAL, "amber": AMBER, "blue": BLUE}


def arrow(x1, y1, x2, y2, color="ink", w=1.15, dash=None, head=True, curve=None, op=1):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    if curve:
        # quadratic through control point
        cx, cy = curve
        path = f"M{x1:.1f},{y1:.1f} Q{cx:.1f},{cy:.1f} {x2:.1f},{y2:.1f}"
    else:
        path = f"M{x1:.1f},{y1:.1f} L{x2:.1f},{y2:.1f}"
    m = f' marker-end="url(#m-{color})"' if head else ""
    return (f'<path d="{path}" fill="none" stroke="{MARK[color]}" stroke-width="{w}" '
            f'stroke-linecap="round" opacity="{op}"{d}{m}/>')


def defs():
    parts = ['<defs>']
    for name, col in MARK.items():
        parts.append(f'<marker id="m-{name}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" '
                     f'markerHeight="6.5" orient="auto-start-reverse">'
                     f'<path d="M0,1 L9,5 L0,9 z" fill="{col}"/></marker>')
    parts.append("</defs>")
    return "".join(parts)


def page(eyebrow, title, lead, body, legend=None, foot=None, page_no=""):
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
         defs(),
         f'<rect width="{W}" height="{H}" fill="#ffffff"/>',
         t(M, 58, eyebrow, size=8.4, fill=MUT, w=700, ls=1.9),
         t(M, 88, title, size=21, fill=INK, w=750),
         ]
    for i, line in enumerate(lead):
        o.append(t(M, 114 + i * 15, line, size=9.8, fill=BODY, w=450))
    y = 114 + (len(lead) - 1) * 15 + 12
    o.append(f'<line x1="{M}" y1="{y:.1f}" x2="{W-M}" y2="{y:.1f}" stroke="{HAIR}" stroke-width="1"/>')
    o.append(body)
    if legend:
        o.append(legend)
    if foot:
        o.append(f'<line x1="{M}" y1="{H-64:.1f}" x2="{W-M}" y2="{H-64:.1f}" stroke="{HAIR}" stroke-width="1"/>')
        o.append(t(M, H - 46, foot, size=8.2, fill=MUT, w=500))
        o.append(t(W - M, H - 46, page_no, size=8.2, fill=MUT, w=600, anchor="end"))
    o.append("</svg>")
    return "".join(o)


def legend(y, entries):
    """entries: list of (kind, label, color) kind in box|store|circle|line|dash"""
    out = [f'<line x1="{M}" y1="{y-14:.1f}" x2="{W-M}" y2="{y-14:.1f}" stroke="{HAIR}" stroke-width="1"/>']
    x = M
    for kind, text, col in entries:
        if kind == "proc":
            out.append(rect(x, y - 8, 20, 12, fill="#EFF6F4", stroke=col or TEAL))
            x += 27
        elif kind == "box":
            out.append(rect(x, y - 8, 20, 12, fill="#fff", stroke=col or HAIR))
            x += 27
        elif kind == "tint":
            out.append(rect(x, y - 8, 20, 12, fill=col, stroke=col))
            x += 27
        elif kind == "circle":
            out.append(f'<circle cx="{x+10}" cy="{y-2}" r="6.2" fill="#fff" stroke="{col}" stroke-width="1.1"/>')
            x += 27
        elif kind == "line":
            out.append(arrow(x, y - 2, x + 22, y - 2, color="ink", w=1.2))
            x += 30
        elif kind == "dash":
            out.append(arrow(x, y - 2, x + 22, y - 2, color="ink", w=1.2, dash="3 2.6"))
            x += 30
        out.append(t(x, y + 1, text, size=8.4, fill=MUT, w=500))
        x += len(text) * 4.6 + 26
    return "".join(out)


def poly(pts, color="ink", w=1.15, dash=None, head=True, op=1):
    d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    ds = f' stroke-dasharray="{dash}"' if dash else ""
    m = f' marker-end="url(#m-{color})"' if head else ""
    return (f'<path d="{d}" fill="none" stroke="{MARK[color]}" stroke-width="{w}" '
            f'stroke-linejoin="round" stroke-linecap="round" opacity="{op}"{ds}{m}/>')


def store(x, y, w, h, key, name, sub=None, accents=TEAL):
    """DFD data store: open-ended rectangle with the key in a left gutter."""
    out = [rect(x, y, w, h, fill="#ffffff", stroke="#B9C4CE", sw=1.1)]
    out.append(f'<rect x="{x+0.5:.1f}" y="{y+0.5:.1f}" width="46" height="{h-1:.1f}" fill="{TINT}"/>')
    out.append(f'<line x1="{x+46.5:.1f}" y1="{y:.1f}" x2="{x+46.5:.1f}" y2="{y+h:.1f}" stroke="#B9C4CE"/>')
    out.append(t(x + 23, y + h / 2 + 3.5, key, size=9.4, fill=INK, w=700, anchor="middle", mono=True))
    cy = y + h / 2 - (4 if sub else -4)
    out.append(t(x + 60, cy, name, size=9.6, fill=INK, w=650))
    if sub:
        out.append(t(x + 60, cy + 15, sub, size=8.2, fill=MUT, w=500))
    return "".join(out)


def proc(x, y, w, h, num, verb, sub=None, accent=TEAL):
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="2" fill="{accent}" opacity="0.05"/>',
           rect(x, y, w, h, fill="none", stroke=accent, sw=1.2)]
    out.append(t(x + 13, y + 20, num, size=8.2, fill=accent, w=700, ls=1.2, mono=True))
    out.append(t(x + 13, y + 40, verb, size=9.8, fill=INK, w=650))
    if sub:
        out.append(t(x + 13, y + 56, sub, size=8.2, fill=MUT, w=500))
    return "".join(out)
