# Power BI evidence — what belongs in this folder

This folder is the missing half of the BI component: the rendered proof. It is empty on purpose — nothing here may be fabricated from the PBIP source or from the web dashboard.

Drop these files here after the one Windows session described in [`../08-POWERBI-ON-MAC.md`](../08-POWERBI-ON-MAC.md):

| File | Where it comes from | What it proves |
|---|---|---|
| `executive.png` | Power BI Desktop → **Executive Dashboard** page, after Refresh | The report renders; the KPI cards read 10,560 · 66,108 kWh · 167,075 EGP · 88.18 kW · 62.21% |
| `quality.png` | Power BI Desktop → **Data Quality & Reconciliation** page | Source vs loaded vs quarantined, count and kWh differences, quarantine by reason |
| `smartenergy.pbix` | File → Save As (optional, size permitting) | A binary report exists, if the assessor asks for `.pbix` rather than PBIP |
| `published-url.txt` | File → Publish → workspace URL | The report is reachable from a browser, which is what makes it usable from macOS afterwards |

## After you add them

1. Replace the sentence in [`../05-RUBRIC-READINESS.md`](../05-RUBRIC-READINESS.md) §4 that currently reads "Power BI Desktop refresh + screenshots" with the date and the file names.
2. In `06-FINAL-REPORT.pdf` §8.4, the same line can move from "not executed" to "executed on <date>" — the source is `final-report/report.html`, re-rendered with the same pipeline.
3. Keep the numbers identical to section 7 of the report. If Desktop shows a different total, the problem is the batch parameter, not the report — check `DwBatchId` first.

## What must never go here

- Screenshots of the web dashboard presented as Power BI.
- Composites assembled from the PBIR JSON.
- Any image without the batch id visible in the frame.

If the frame does not show which batch produced it, it is not evidence.
