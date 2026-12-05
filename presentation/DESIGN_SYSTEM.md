# Precision Glass — the presentation design system

One neutral canvas, one signal colour, frosted surfaces, and **a different motion
language for every idea**. This replaces the earlier editorial/atlas skin (grid
paper, serif italic, rust accent, and the same card animation repeated on every
page).

## Tokens

| Role | Value | Notes |
| :--- | :--- | :--- |
| Canvas | `#f2f3f5` + three soft radial washes | never flat white, never dark |
| Text | `#0b0f14` / `#333c48` / `#6a7480` | three-step hierarchy only |
| Hairline | `rgba(11,15,20,.085)` | 1px everywhere, no double borders |
| Signal | `#0a6e5a` (jade) | one accent; no second brand colour |
| Slate | `#2f4a68` | data-only, used for splits |
| Warning / danger | `#8a641c` / `#9b3b36` | text and hairlines, never block fills |
| Glass | `rgba(255,255,255,.62–.82)` + `blur(16–26px)` | cards, rails, header |
| Radius | 28 / 20 / 14 / 10 | outer card → inner panel |
| Elevation | three soft shadows | no hard `box-shadow: 4px 4px 0` |

Typography: Manrope only. Display = 600 weight at `-0.045em`; body = 400/550;
labels = 0.6–0.68rem, `0.14em` tracking, uppercase. Numbers are tabular.
No serif, no monospace outside SQL/code.

## Motion inventory — one language per surface

| Surface | What moves | Why it is unique |
| :--- | :--- | :--- |
| Home hero | masked line rise + drifting light field (`SignalField`) | continuous ambient depth, runs once |
| Home journey | `PipelineField`: four lanes converge, packets travel real SVG paths, stages pulse on arrival | the only packet-path animation in the product |
| DW overview / BI | **RAIL**: measured rail, comet packet with trail, caption rises with blur | horizontal, one continuous line |
| DW sources / ETL / lectures | **LEDGER**: rows cascade from the left, active row sweeps its own light | vertical list, no rail at all |
| DW ingestion / OLAP | **SPINE**: vertical spine, number rotates on activation, rows expand | geometry changes from horizontal to vertical |
| DW quality / model | **ORBIT**: nodes float on staggered offsets, active node carries a rotating ring | only place with float + conic ring |
| DW star schema | nodes drift 5px on 9–12s cycles | slowest motion in the product |
| DW analytics | bars grow per tariff class, crosshair resolves values | data-driven, not decorative |
| ASE chapters | RAIL → LEDGER → SPINE → ORBIT rotating by chapter | no two consecutive ASE chapters share a language |
| Platform | live ticker rows, waveform bars, SSE state dot | operational tempo |
| Project deck | scene-specific scenes + progress rail | presentation mode, dark glass |
| Track decks | chapter-per-slide with staggered step rows | DW, ASE and platform each open their **own** deck from the same launcher |

Every animation is disabled under `prefers-reduced-motion`, and no animation is
required to read the content: all values are in the DOM before motion starts.

## Chapter → motion map

| Route | Motion |
| :--- | :--- |
| `/data-warehouse` | RAIL |
| `/data-warehouse/sources` | LEDGER |
| `/data-warehouse/ingestion` | SPINE |
| `/data-warehouse/quality` | ORBIT |
| `/data-warehouse/etl` | LEDGER |
| `/data-warehouse/model` | ORBIT |
| `/data-warehouse/olap` | SPINE |
| `/data-warehouse/analytics` | RAIL |
| `/data-warehouse/lectures` | LEDGER |
| `/software-engineering` | ORBIT |
| `/software-engineering/requirements` | LEDGER |
| `/software-engineering/modeling` | SPINE |
| `/software-engineering/architecture` | RAIL |
| `/software-engineering/behavior` | ORBIT |
| `/software-engineering/verification` | LEDGER |

## Files

- `app/precision-glass.css` — canvas, typography, chrome, hero, flow base, deck.
- `app/precision-tracks.css` — track skins, four motion variants, contrast contracts.
- `components/motion/signal-field.*` — hero ambient field.
- `components/motion/pipeline-field.*` — the signature data journey.
- `components/flow/flow-explainer.tsx` — `variant: "rail" | "spine" | "orbit" | "ledger"`.

## Rules for future work

1. Do not add a second accent colour. Warnings are hairlines and text only.
2. Do not reuse a motion language on two neighbouring sections.
3. Glass requires a background behind it; never place a glass card on itself.
4. No decorative grid paper, no rotated labels, no serif display type.
5. If a value needs emphasis, use size and weight — not a new colour.

## Brand

The product is **Wattline** (Smart Energy Platform stays the academic subtitle).
One mark — a measured baseline with a single mint pulse — is used at four sizes:
header, sidebars, deck, favicon. Identity rules, assets and the printable brand
sheet live in `presentation/brand/`; never redraw the mark per surface.
