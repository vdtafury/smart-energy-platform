import { BookCheck, CheckCircle2, DatabaseZap, GitCommitHorizontal, RefreshCcw, Waves } from "lucide-react";
import type { Metadata } from "next";
import { EtlReplayLab } from "@/components/dw/etl-replay-lab";
import { DwCallout, DwChapterNavigation, DwEvidenceStrip, DwPageIntro, DwSectionTitle, DwSqlBlock } from "@/components/dw/dw-ui";
import { dwWatermark } from "@/content/dw-evidence";

export const metadata: Metadata = { title: "Incremental ETL & Reconciliation" };

export default function DwEtlPage() {
  return (
    <>
      <DwPageIntro chapterNumber="04" eyebrow="INCREMENTAL ETL & RECONCILIATION" title="Load once. Prove the balance. Replay without duplication." description="Incremental loading needs more than a timestamp filter. It needs a committed checkpoint, an atomic load, natural-key protection, and a reconciliation equation that accounts for every accepted and rejected row." dwIds={["DW-05", "DW-06", "DW-11"]} icon={DatabaseZap} />
      <DwEvidenceStrip label="SAME-BATCH REPLAY · VERIFIED" />

      <DwSectionTitle eyebrow="DW-05 · TRANSACTIONAL ETL" title="A replay-safe sequence" description="Use the explainer to follow the algorithm. Its animated run count is deliberately labeled as illustrative; the verified PostgreSQL result below is the evidence of two actual executions." />
      <EtlReplayLab />

      <div className="dw-grid dw-grid--2 dw-section-spaced">
        <section>
          <DwSectionTitle eyebrow="WATERMARK CONTRACT" title="Advance only after commit" />
          <div className="dw-card dw-watermark-card">
            <Waves size={24} />
            <code>{dwWatermark.pipeline}</code>
            <dl className="dw-definition-list">
              <div><dt>Last watermark UTC</dt><dd>{dwWatermark.lastWatermarkUtc}</dd></div>
              <div><dt>Last source ID</dt><dd>{dwWatermark.lastSourceId}</dd></div>
              <div><dt>Last successful batch</dt><dd>{dwWatermark.lastBatchId}</dd></div>
            </dl>
            <p>A failed transaction leaves staging, facts, quarantine, reconciliation, and the high-water checkpoint uncommitted.</p>
          </div>
        </section>
        <section>
          <DwSectionTitle eyebrow="IDEMPOTENCY CONTRACT" title="Natural keys + scoped cleanup" />
          <DwSqlBlock label="FACT INSERT">{`ON CONFLICT (source_reading_id) DO NOTHING;
-- A second constraint protects (meter_key, date_key, time_key).

-- Replay cleanup is scoped to the current batch:
DELETE FROM dw.stg_energy_readings WHERE batch_id = $1;
DELETE FROM dw.quarantine        WHERE batch_id = $1;`}</DwSqlBlock>
        </section>
      </div>

      <DwSectionTitle eyebrow="DW-11 · RECONCILIATION FUNCTION" title="The database checks the loader’s arithmetic" description="V007 corrected two execution defects exposed only by real PostgreSQL: an ambiguous batch_id conflict target and a return query whose column count did not match the function result." />
      <DwSqlBlock label="dw.fn_run_reconciliation">{`INSERT INTO dw.reconciliation_runs (...)
VALUES (...)
ON CONFLICT (batch_id) DO UPDATE SET
    target_fact_count = EXCLUDED.target_fact_count,
    quarantine_count  = EXCLUDED.quarantine_count,
    count_diff        = EXCLUDED.count_diff,
    kwh_diff          = EXCLUDED.kwh_diff,
    status            = EXCLUDED.status;

-- Verified return:
(batch_id, source_record_count, target_fact_count,
 quarantine_count, count_diff, kwh_diff, status)`}</DwSqlBlock>

      <div className="dw-replay-proof">
        <div className="dw-replay-proof__heading"><RefreshCcw size={21} /><div><span>ACTUAL POSTGRESQL RESULT</span><h3>First load vs. exact replay</h3></div><span className="dw-pill dw-pill--success">PASS</span></div>
        <div className="dw-table-wrap"><table className="dw-table"><thead><tr><th>OBJECT</th><th>AFTER FIRST LOAD</th><th>AFTER SECOND LOAD</th><th>EXPECTED</th><th>RESULT</th></tr></thead><tbody>
          {[ ["dw.fact_energy_consumption", "10,560"], ["dw.stg_energy_readings", "10,560"], ["dw.quarantine", "45"], ["dw.reconciliation_runs", "1"] ].map(([object, count]) => <tr key={object}><td><code>{object}</code></td><td className="dw-number">{count}</td><td className="dw-number">{count}</td><td>No duplicates</td><td><span className="dw-pill dw-pill--success"><CheckCircle2 size={11} />PASS</span></td></tr>)}
        </tbody></table></div>
      </div>

      <div className="dw-grid dw-grid--3 dw-section-spaced">
        <div className="dw-card"><GitCommitHorizontal size={22} /><h3>Atomic load</h3><p>Replay cleanup, staging, quarantine, facts, watermark, and reconciliation commit in one transaction.</p></div>
        <div className="dw-card"><BookCheck size={22} /><h3>Mathematical balance</h3><p>10,605 = 10,560 + 45. Accepted source kWh equals target kWh to four decimal places.</p></div>
        <div className="dw-card"><RefreshCcw size={22} /><h3>Repeatable evidence</h3><p><code>dw_postgres_smoke.py</code> reruns the reconciliation and validates counts, dimensions, views, and ROLLUP.</p></div>
      </div>
      <DwCallout title="One subtle distinction">
        Replaying the <strong>same batch ID</strong> replaces its audit/staging evidence and avoids duplicate facts. A new incremental batch still needs a bounded source window and a committed watermark. This is idempotent batch recovery—not a claim that late-arriving SCD history or exactly-once distributed streaming has been implemented.
      </DwCallout>
      <DwChapterNavigation slug="etl" />
    </>
  );
}
