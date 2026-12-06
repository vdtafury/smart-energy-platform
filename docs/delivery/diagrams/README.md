# Diagram set — source and build

`../09-DIAGRAMS.pdf` is the printable set (7 pages: cover + six diagrams). This folder holds the vector sources, and `source/` holds the generator.

## What is in the set

| # | Diagram | Answers | Page |
|---|---|---|---|
| 01 | Context DFD | Who is outside the system, and what crosses the boundary | 2 |
| 02 | Level-0 DFD | What the four processes and two stores are, balanced against 01 | 3 |
| 03 | Architecture | Source → integration → storage → consumption, and why nothing is written back | 4 |
| 04 | One ETL run | What each gate counted, measured batch plus a 10K batch for scale | 5 |
| 05 | Star schema | Fact grain, six dimensions, keys versus measures | 6 |
| 06 | Traceability | One value followed from the archive row to the number on the page | 7 |

## Regenerating

```bash
cd docs/delivery/diagrams/source
for n in 0 1 2 3 4 5 6; do python3 p$n.py; done   # writes ../p*.svg
python3 assemble.py                                # writes ../diagrams.html
```

Then print `diagrams.html` to A4 with **zero margins** and background graphics on. The build that produced the committed PDF used headless Chromium with `preferCSSPageSize`; any browser's "Save as PDF" works if margins are set to none.

## Rules the drawings follow

- Boxes are documents, not badges: 2px corner radius, no shadows, no gradient.
- Colour carries one meaning each — teal = warehouse/process, amber = refused/quarantined, grey = external.
- Every number on a page is a number that exists in the database, the report, or the deck.
- The two DFD pages must balance against each other: 3 inputs, 3 outputs, same six flow names.

## Editing a single diagram

Each `pN.py` is self-contained and uses `lib.py` for text, cards, arrows and legends. Coordinates are plain SVG user units on a 794 × 1123 canvas (A4 at 96 dpi), so a box is just `card(x, y, w, h, title)`.
