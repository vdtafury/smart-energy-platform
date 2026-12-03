-- ============================================================================
-- V007__fix_reconciliation_conflict_target.sql
-- Domain: DW reconciliation control plane
-- Fix: PL/pgSQL exposes the function's batch_id output variable. Referencing
-- ON CONFLICT (batch_id) is therefore ambiguous at execution time. Target the
-- existing unique constraint explicitly so first inserts and idempotent upserts
-- both execute on real PostgreSQL.
-- ============================================================================

CREATE OR REPLACE FUNCTION dw.fn_run_reconciliation(
    p_batch_id            VARCHAR(64),
    p_window_start_utc    TIMESTAMPTZ,
    p_window_end_utc      TIMESTAMPTZ,
    p_source_record_count INT,
    p_source_valid_kwh    NUMERIC(18,4)
)
RETURNS TABLE (
    batch_id            VARCHAR(64),
    source_record_count INT,
    target_fact_count   INT,
    quarantine_count    INT,
    count_diff          INT,
    kwh_diff            NUMERIC(18,4),
    status              VARCHAR(20)
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_target_count     INT := 0;
    v_target_kwh       NUMERIC(18,4) := 0;
    v_quarantine_count INT := 0;
    v_count_diff       INT := 0;
    v_kwh_diff         NUMERIC(18,4) := 0;
    v_status           VARCHAR(20);
BEGIN
    SELECT COUNT(*)::INT, COALESCE(SUM(f.energy_consumed_kwh), 0)
    INTO v_target_count, v_target_kwh
    FROM dw.fact_energy_consumption f
    WHERE f.batch_id = p_batch_id;

    SELECT COUNT(*)::INT
    INTO v_quarantine_count
    FROM dw.quarantine q
    WHERE q.batch_id = p_batch_id;

    v_count_diff := p_source_record_count - (v_target_count + v_quarantine_count);
    v_kwh_diff   := p_source_valid_kwh - v_target_kwh;

    IF v_count_diff = 0 AND ABS(v_kwh_diff) < 0.01 AND v_quarantine_count = 0 THEN
        v_status := 'MATCHED';
    ELSIF v_count_diff = 0 AND ABS(v_kwh_diff) < 0.01 AND v_quarantine_count > 0 THEN
        v_status := 'REVIEW_NEEDED';
    ELSE
        v_status := 'MISMATCH';
    END IF;

    INSERT INTO dw.reconciliation_runs (
        batch_id, window_start_utc, window_end_utc,
        source_record_count, target_fact_count, quarantine_count,
        source_valid_kwh, target_total_kwh, count_diff, kwh_diff, status
    ) VALUES (
        p_batch_id, p_window_start_utc, p_window_end_utc,
        p_source_record_count, v_target_count, v_quarantine_count,
        p_source_valid_kwh, v_target_kwh, v_count_diff, v_kwh_diff, v_status
    )
    ON CONFLICT ON CONSTRAINT reconciliation_runs_batch_id_key DO UPDATE SET
        target_fact_count = EXCLUDED.target_fact_count,
        quarantine_count = EXCLUDED.quarantine_count,
        target_total_kwh = EXCLUDED.target_total_kwh,
        count_diff = EXCLUDED.count_diff,
        kwh_diff = EXCLUDED.kwh_diff,
        status = EXCLUDED.status,
        checked_at_utc = NOW();

    RETURN QUERY
    SELECT r.batch_id, r.source_record_count, r.target_fact_count,
           r.quarantine_count, r.count_diff, r.kwh_diff, r.status
    FROM dw.reconciliation_runs r
    WHERE r.batch_id = p_batch_id;
END;
$$;
