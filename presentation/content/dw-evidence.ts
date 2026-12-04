/**
 * Executed PostgreSQL evidence snapshot, not a live browser feed.
 * Source batch: DW-LOCAL-10K-20261203-A (seed 42, 11 days).
 * Verified on PostgreSQL 16.11 after two executions of the same batch.
 * UI values come from dw.vw_* views and the OLAP query pack.
 */

export const dwEvidenceMeta = {
  batchId: "DW-LOCAL-10K-20261203-A",
  executedOn: "2026-12-03",
  database: "PostgreSQL 16.11",
  datasetWindow: "20–30 Nov 2026 · 11 days · UTC",
  sourceRows: 10605,
  factRows: 10560,
  quarantinedRows: 45,
  countDiff: 0,
  kwhDiff: "0.0000",
  qualityPassRate: 99.58,
  reconciliationStatus: "REVIEW_NEEDED",
  exactReplay: "Second load added no duplicate facts, staging, quarantine, or reconciliation runs.",
} as const;

export const dwKpi = {
  totalEnergyKwh: 66107.807,
  totalCostEgp: 167075.49,
  peakDemandKw: 88.1781,
  averageKwhPerInterval: 6.2602,
  peakTariffEnergyKwh: 31982.8425,
  peakTariffCostEgp: 103944.29,
  peakEnergySharePct: 48.38,
  peakCostSharePct: 62.21,
  activeMeters: 10,
  activeSites: 3,
} as const;

export type DwSiteEvidence = {
  code: string;
  name: string;
  shortName: string;
  city: string;
  region: string;
  night: number;
  morning: number;
  afternoon: number;
  evening: number;
  totalKwh: number;
  totalCostEgp: number;
};

export const dwSites: DwSiteEvidence[] = [
  {
    code: "SITE-CAI-01", name: "Cairo Industrial Plant", shortName: "Cairo", city: "Cairo", region: "Greater Cairo",
    night: 4428.4535, morning: 8087.7291, afternoon: 9284.4655, evening: 6551.8434,
    totalKwh: 28352.4915, totalCostEgp: 72560.57,
  },
  {
    code: "SITE-ALX-02", name: "Alexandria Logistics Hub", shortName: "Alexandria", city: "Alexandria", region: "Delta & Coast",
    night: 4957.0106, morning: 6243.2715, afternoon: 7019.7275, evening: 6373.8083,
    totalKwh: 24593.8179, totalCostEgp: 61743.04,
  },
  {
    code: "SITE-GIZ-03", name: "Giza Smart Office Campus", shortName: "Giza", city: "Giza", region: "Greater Cairo",
    night: 2562.0998, morning: 3748.8053, afternoon: 4260.6248, evening: 2589.9677,
    totalKwh: 13161.4976, totalCostEgp: 32771.88,
  },
];

export type DwHourEvidence = {
  hour: number;
  dayPeriod: "Night" | "Morning" | "Afternoon" | "Evening";
  tariff: "PEAK" | "OFF_PEAK";
  energyKwh: number;
  averageDemandKw: number;
  peakDemandKw: number;
  costEgp: number;
};

export const dwHourlyProfile: DwHourEvidence[] = [
  { hour: 0, dayPeriod: "Night", tariff: "OFF_PEAK", energyKwh: 1962.2858, averageDemandKw: 17.839, peakDemandKw: 64.1008, costEgp: 3630.23 },
  { hour: 1, dayPeriod: "Night", tariff: "OFF_PEAK", energyKwh: 1964.254, averageDemandKw: 17.8569, peakDemandKw: 64.8446, costEgp: 3633.87 },
  { hour: 2, dayPeriod: "Night", tariff: "OFF_PEAK", energyKwh: 1971.1352, averageDemandKw: 17.9194, peakDemandKw: 65.4317, costEgp: 3646.60 },
  { hour: 3, dayPeriod: "Night", tariff: "OFF_PEAK", energyKwh: 1995.6484, averageDemandKw: 18.1423, peakDemandKw: 66.0669, costEgp: 3691.95 },
  { hour: 4, dayPeriod: "Night", tariff: "OFF_PEAK", energyKwh: 2020.1653, averageDemandKw: 18.3651, peakDemandKw: 67.4838, costEgp: 3737.31 },
  { hour: 5, dayPeriod: "Night", tariff: "OFF_PEAK", energyKwh: 2034.0752, averageDemandKw: 18.4916, peakDemandKw: 69.1203, costEgp: 3763.04 },
  { hour: 6, dayPeriod: "Morning", tariff: "OFF_PEAK", energyKwh: 2050.5271, averageDemandKw: 18.6412, peakDemandKw: 70.5102, costEgp: 3793.48 },
  { hour: 7, dayPeriod: "Morning", tariff: "OFF_PEAK", energyKwh: 2863.7303, averageDemandKw: 26.0339, peakDemandKw: 78.3904, costEgp: 5297.90 },
  { hour: 8, dayPeriod: "Morning", tariff: "OFF_PEAK", energyKwh: 3197.716, averageDemandKw: 29.0701, peakDemandKw: 78.6483, costEgp: 5915.78 },
  { hour: 9, dayPeriod: "Morning", tariff: "OFF_PEAK", energyKwh: 3259.0435, averageDemandKw: 29.6277, peakDemandKw: 77.7284, costEgp: 6029.23 },
  { hour: 10, dayPeriod: "Morning", tariff: "OFF_PEAK", energyKwh: 3332.752, averageDemandKw: 30.2977, peakDemandKw: 78.3634, costEgp: 6165.59 },
  { hour: 11, dayPeriod: "Morning", tariff: "OFF_PEAK", energyKwh: 3376.037, averageDemandKw: 30.6912, peakDemandKw: 78.4739, costEgp: 6245.67 },
  { hour: 12, dayPeriod: "Afternoon", tariff: "PEAK", energyKwh: 3381.7327, averageDemandKw: 30.743, peakDemandKw: 78.7314, costEgp: 10990.64 },
  { hour: 13, dayPeriod: "Afternoon", tariff: "PEAK", energyKwh: 3388.9369, averageDemandKw: 30.8085, peakDemandKw: 85.6017, costEgp: 11014.05 },
  { hour: 14, dayPeriod: "Afternoon", tariff: "PEAK", energyKwh: 3411.6216, averageDemandKw: 31.0147, peakDemandKw: 88.1781, costEgp: 11087.78 },
  { hour: 15, dayPeriod: "Afternoon", tariff: "PEAK", energyKwh: 3520.7771, averageDemandKw: 32.0071, peakDemandKw: 84.4472, costEgp: 11442.53 },
  { hour: 16, dayPeriod: "Afternoon", tariff: "PEAK", energyKwh: 3470.2617, averageDemandKw: 31.5478, peakDemandKw: 77.6988, costEgp: 11278.36 },
  { hour: 17, dayPeriod: "Afternoon", tariff: "PEAK", energyKwh: 3391.4878, averageDemandKw: 30.8317, peakDemandKw: 78.3894, costEgp: 11022.34 },
  { hour: 18, dayPeriod: "Evening", tariff: "PEAK", energyKwh: 3184.2853, averageDemandKw: 28.9481, peakDemandKw: 78.6237, costEgp: 10348.93 },
  { hour: 19, dayPeriod: "Evening", tariff: "PEAK", energyKwh: 3073.4653, averageDemandKw: 27.9406, peakDemandKw: 76.9884, costEgp: 9988.77 },
  { hour: 20, dayPeriod: "Evening", tariff: "PEAK", energyKwh: 3011.2266, averageDemandKw: 27.3748, peakDemandKw: 77.7065, costEgp: 9786.49 },
  { hour: 21, dayPeriod: "Evening", tariff: "PEAK", energyKwh: 2149.0475, averageDemandKw: 19.5368, peakDemandKw: 66.4606, costEgp: 6984.41 },
  { hour: 22, dayPeriod: "Evening", tariff: "OFF_PEAK", energyKwh: 2145.8719, averageDemandKw: 19.5079, peakDemandKw: 65.457, costEgp: 3969.86 },
  { hour: 23, dayPeriod: "Evening", tariff: "OFF_PEAK", energyKwh: 1951.7228, averageDemandKw: 17.7429, peakDemandKw: 64.7363, costEgp: 3610.69 },
];

export type DwEquipmentEvidence = {
  code: string;
  name: string;
  type: string;
  site: string;
  ratedKw: number;
  energyKwh: number;
  peakDemandKw: number;
  costEgp: number;
};

export const dwEquipment: DwEquipmentEvidence[] = [
  { code: "EQ-ALX-COLD-05", name: "Cold Storage Freezer A", type: "Refrigeration", site: "Alexandria", ratedKw: 95, energyKwh: 17025.482, peakDemandKw: 84.7565, costEgp: 41698.62 },
  { code: "EQ-CAI-CNC-02", name: "CNC Milling Line 1", type: "Machinery", site: "Cairo", ratedKw: 110, energyKwh: 12101.7653, peakDemandKw: 87.3291, costEgp: 31368.72 },
  { code: "EQ-GIZ-SRV-09", name: "Data Center Server Rack A", type: "IT_Load", site: "Giza", ratedKw: 48, energyKwh: 9504.0588, peakDemandKw: 43.0777, costEgp: 23262.97 },
  { code: "EQ-CAI-HVAC-01", name: "Central Chiller Unit A", type: "HVAC", site: "Cairo", ratedKw: 85, energyKwh: 7861.6381, peakDemandKw: 88.1781, costEgp: 19997.21 },
  { code: "EQ-CAI-COMP-03", name: "Air Compressor Bank", type: "Machinery", site: "Cairo", ratedKw: 65, energyKwh: 5994.6225, peakDemandKw: 39.0343, costEgp: 15543.22 },
  { code: "EQ-ALX-CONV-06", name: "Automated Sorting Conveyor", type: "Machinery", site: "Alexandria", ratedKw: 52, energyKwh: 4613.9259, peakDemandKw: 30.018, costEgp: 11964.44 },
  { code: "EQ-ALX-EV-07", name: "Electric Forklift Chargers", type: "EV_Charging", site: "Alexandria", ratedKw: 44, energyKwh: 2954.41, peakDemandKw: 23.948, costEgp: 8079.98 },
  { code: "EQ-GIZ-HVAC-08", name: "Campus VRF Climate System", type: "HVAC", site: "Giza", ratedKw: 60, energyKwh: 2844.4992, peakDemandKw: 30.337, costEgp: 7400.43 },
  { code: "EQ-CAI-LGT-04", name: "Factory Floor LED Bay", type: "Lighting", site: "Cairo", ratedKw: 28, energyKwh: 2394.4656, peakDemandKw: 14.0385, costEgp: 5651.43 },
  { code: "EQ-GIZ-LGT-10", name: "Smart Office Lighting Grid", type: "Lighting", site: "Giza", ratedKw: 22, energyKwh: 812.9396, peakDemandKw: 8.4645, costEgp: 2108.48 },
];

export const dwQuarantine = [
  { code: "DUPLICATE_READING", count: 20, action: "Retain the first natural key; audit the retry.", tone: "warning" },
  { code: "NEGATIVE_KWH", count: 12, action: "Reject negative energy before any fact insert.", tone: "danger" },
  { code: "UNKNOWN_ENTITY", count: 8, action: "Resolve meter/master-data identity before reload.", tone: "danger" },
  { code: "INVALID_TIMESTAMP", count: 5, action: "Repair and replay with explicit UTC semantics.", tone: "warning" },
] as const;

export const dwDimensionCounts = [
  { table: "dim_date", rows: 11 },
  { table: "dim_time", rows: 96 },
  { table: "dim_site", rows: 3 },
  { table: "dim_equipment", rows: 10 },
  { table: "dim_meter", rows: 10 },
  { table: "dim_tariff", rows: 2 },
] as const;

export const dwWatermark = {
  pipeline: "energy_consumption_etl",
  lastWatermarkUtc: "2026-11-30T23:45:00Z",
  lastSourceId: 10560,
  lastBatchId: "DW-LOCAL-10K-20261203-A",
} as const;

export type DwRollupRow = {
  region: string;
  site: string;
  equipmentType: string;
  energyKwh: number;
  costEgp: number;
  intervals: number;
};

export const dwRollupRows: DwRollupRow[] = [
  { region: "Delta & Coast", site: "Alexandria Logistics Hub", equipmentType: "EV_Charging", energyKwh: 2954.41, costEgp: 8079.98, intervals: 1056 },
  { region: "Delta & Coast", site: "Alexandria Logistics Hub", equipmentType: "Machinery", energyKwh: 4613.93, costEgp: 11964.44, intervals: 1056 },
  { region: "Delta & Coast", site: "Alexandria Logistics Hub", equipmentType: "Refrigeration", energyKwh: 17025.48, costEgp: 41698.62, intervals: 1056 },
  { region: "Delta & Coast", site: "Alexandria Logistics Hub", equipmentType: "ALL TYPES", energyKwh: 24593.82, costEgp: 61743.04, intervals: 3168 },
  { region: "Delta & Coast", site: "ALL SITES", equipmentType: "ALL TYPES", energyKwh: 24593.82, costEgp: 61743.04, intervals: 3168 },
  { region: "Greater Cairo", site: "Cairo Industrial Plant", equipmentType: "HVAC", energyKwh: 7861.64, costEgp: 19997.21, intervals: 1056 },
  { region: "Greater Cairo", site: "Cairo Industrial Plant", equipmentType: "Lighting", energyKwh: 2394.47, costEgp: 5651.43, intervals: 1056 },
  { region: "Greater Cairo", site: "Cairo Industrial Plant", equipmentType: "Machinery", energyKwh: 18096.39, costEgp: 46911.93, intervals: 2112 },
  { region: "Greater Cairo", site: "Cairo Industrial Plant", equipmentType: "ALL TYPES", energyKwh: 28352.49, costEgp: 72560.57, intervals: 4224 },
  { region: "Greater Cairo", site: "Giza Smart Office Campus", equipmentType: "HVAC", energyKwh: 2844.50, costEgp: 7400.43, intervals: 1056 },
  { region: "Greater Cairo", site: "Giza Smart Office Campus", equipmentType: "IT_Load", energyKwh: 9504.06, costEgp: 23262.97, intervals: 1056 },
  { region: "Greater Cairo", site: "Giza Smart Office Campus", equipmentType: "Lighting", energyKwh: 812.94, costEgp: 2108.48, intervals: 1056 },
  { region: "Greater Cairo", site: "Giza Smart Office Campus", equipmentType: "ALL TYPES", energyKwh: 13161.50, costEgp: 32771.88, intervals: 3168 },
  { region: "Greater Cairo", site: "ALL SITES", equipmentType: "ALL TYPES", energyKwh: 41513.99, costEgp: 105332.45, intervals: 7392 },
  { region: "ALL REGIONS", site: "ALL SITES", equipmentType: "ALL TYPES", energyKwh: 66107.81, costEgp: 167075.49, intervals: 10560 },
];

export const dwPeakSlice = [
  { site: "Alexandria Logistics Hub", equipment: "Cold Storage Freezer A", energyKwh: 7286.77, costEgp: 23682.00 },
  { site: "Cairo Industrial Plant", equipment: "CNC Milling Line 1", energyKwh: 6414.60, costEgp: 20847.46 },
  { site: "Giza Smart Office Campus", equipment: "Data Center Server Rack A", energyKwh: 4057.46, costEgp: 13186.76 },
  { site: "Cairo Industrial Plant", equipment: "Central Chiller Unit A", energyKwh: 3895.12, costEgp: 12659.15 },
  { site: "Cairo Industrial Plant", equipment: "Air Compressor Bank", energyKwh: 3180.83, costEgp: 10337.69 },
  { site: "Alexandria Logistics Hub", equipment: "Automated Sorting Conveyor", energyKwh: 2449.05, costEgp: 7959.41 },
];

export const dwDiceRows = [
  { city: "Cairo", type: "Machinery", period: "Afternoon", energyKwh: 6149.40, costEgp: 19985.56 },
  { city: "Cairo", type: "Machinery", period: "Evening", energyKwh: 4191.48, costEgp: 12578.69 },
  { city: "Cairo", type: "HVAC", period: "Afternoon", energyKwh: 2825.31, costEgp: 9182.26 },
  { city: "Alexandria", type: "Machinery", period: "Afternoon", energyKwh: 1572.05, costEgp: 5109.17 },
  { city: "Cairo", type: "HVAC", period: "Evening", energyKwh: 1515.97, costEgp: 4302.29 },
  { city: "Alexandria", type: "Machinery", period: "Evening", energyKwh: 1065.24, costEgp: 3198.49 },
];

export function formatDwNumber(value: number, maximumFractionDigits = 2) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits }).format(value);
}
