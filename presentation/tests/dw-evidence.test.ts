import { describe, expect, it } from "vitest";
import {
  dwDimensionCounts,
  dwEquipment,
  dwEvidenceMeta,
  dwHourlyProfile,
  dwKpi,
  dwQuarantine,
  dwRollupRows,
  dwSites,
} from "@/content/dw-evidence";

function sum<T>(rows: readonly T[], select: (row: T) => number) {
  return rows.reduce((total, row) => total + select(row), 0);
}

describe("DW executed evidence snapshot", () => {
  it("accounts for every source row and preserves the executed quality rate", () => {
    expect(dwEvidenceMeta.factRows + dwEvidenceMeta.quarantinedRows).toBe(dwEvidenceMeta.sourceRows);
    expect(sum(dwQuarantine, (row) => row.count)).toBe(45);
    expect(dwEvidenceMeta.countDiff).toBe(0);
    expect(dwEvidenceMeta.kwhDiff).toBe("0.0000");
    expect(Number((dwEvidenceMeta.factRows / dwEvidenceMeta.sourceRows * 100).toFixed(2))).toBe(dwEvidenceMeta.qualityPassRate);
  });

  it("balances site energy and cost to the KPI view", () => {
    expect(sum(dwSites, (row) => row.totalKwh)).toBeCloseTo(dwKpi.totalEnergyKwh, 4);
    expect(sum(dwSites, (row) => row.totalCostEgp)).toBeCloseTo(dwKpi.totalCostEgp, 2);
    for (const site of dwSites) {
      expect(site.night + site.morning + site.afternoon + site.evening).toBeCloseTo(site.totalKwh, 4);
    }
  });

  it("balances all 24 hourly energy values and allows only rounded-cost display variance", () => {
    expect(dwHourlyProfile).toHaveLength(24);
    expect(sum(dwHourlyProfile, (row) => row.energyKwh)).toBeCloseTo(dwKpi.totalEnergyKwh, 4);
    expect(sum(dwHourlyProfile, (row) => row.costEgp)).toBeCloseTo(dwKpi.totalCostEgp, 1);
    expect(dwHourlyProfile.filter((row) => row.tariff === "PEAK").map((row) => row.hour)).toEqual([12, 13, 14, 15, 16, 17, 18, 19, 20, 21]);
  });

  it("balances all ten equipment rows to the same fact totals", () => {
    expect(dwEquipment).toHaveLength(10);
    expect(sum(dwEquipment, (row) => row.energyKwh)).toBeCloseTo(dwKpi.totalEnergyKwh, 4);
    expect(sum(dwEquipment, (row) => row.costEgp)).toBeCloseTo(dwKpi.totalCostEgp, 1);
  });

  it("retains the executed ROLLUP grand total and all six populated dimensions", () => {
    const grandTotal = dwRollupRows.find((row) => row.region === "ALL REGIONS");
    expect(grandTotal?.energyKwh).toBeCloseTo(dwKpi.totalEnergyKwh, 2);
    expect(grandTotal?.costEgp).toBe(dwKpi.totalCostEgp);
    expect(grandTotal?.intervals).toBe(dwEvidenceMeta.factRows);
    expect(dwDimensionCounts.map((row) => row.rows)).toEqual([11, 96, 3, 10, 10, 2]);
  });
});
