import { getMwmlProductInfo } from "@/data/mwml-product-info";

export type MwmlPerformancePeriod = "TODAY" | "1M" | "3M" | "6M" | "1Y";

export interface MwmlPerformancePoint {
  label: string;
  value: number;
}

export type MwmlPerformanceSeries = Record<
  MwmlPerformancePeriod,
  MwmlPerformancePoint[]
>;

export interface MwmlAssetSlice {
  name: string;
  value: number;
  color: string;
}

export interface MwmlProductInvestDetail {
  productId: string;
  /** e.g. "↑ +0.3% in this past month." */
  trendLabel: string;
  performance: MwmlPerformanceSeries;
  effectiveYield: string;
  benchmark: string;
  minimumInvestment: string;
  /** NAV / price per unit; used to derive units from amount (amount ÷ navPerUnit). */
  navPerUnit: number;
  fundSummary: string;
  assetAllocation: MwmlAssetSlice[];
}

export const MWML_INVEST_ACCENT = {
  purple: "#7C3CF0",
  purpleBorder: "#7C3CF0",
  purpleMuted: "#9333EA",
} as const;

const MMF_PERFORMANCE: MwmlPerformanceSeries = {
  TODAY: [
    { label: "Open", value: 98.2 },
    { label: "Mid", value: 98.45 },
    { label: "Now", value: 98.6 },
  ],
  "1M": [
    { label: "W1", value: 97.1 },
    { label: "W2", value: 97.8 },
    { label: "W3", value: 98.0 },
    { label: "W4", value: 98.6 },
  ],
  "3M": [
    { label: "M1", value: 96.2 },
    { label: "M2", value: 97.0 },
    { label: "M3", value: 98.6 },
  ],
  "6M": [
    { label: "M1", value: 94.5 },
    { label: "M2", value: 95.8 },
    { label: "M3", value: 96.9 },
    { label: "M4", value: 97.6 },
    { label: "M5", value: 98.1 },
    { label: "M6", value: 98.6 },
  ],
  "1Y": [
    { label: "Q1", value: 93.0 },
    { label: "Q2", value: 94.8 },
    { label: "Q3", value: 96.5 },
    { label: "Q4", value: 98.6 },
  ],
};

const INVEST_BY_PRODUCT: Record<string, MwmlProductInvestDetail> = {
  mmf: {
    productId: "mmf",
    trendLabel: "↑ +0.3% in this past month.",
    performance: MMF_PERFORMANCE,
    effectiveYield: "22.06%",
    benchmark: "91-Day T-Bills",
    minimumInvestment: "10,000",
    navPerUnit: 100,
    fundSummary:
      "The Meristem Money Market Fund (MMMF) is an open-ended mutual fund designed for investors who prioritize safety and easy access to their money. It invests in low-risk, short-term instruments like commercial papers, treasury bills and term deposits—all under the protection of a diversified portfolio strategy aligned with regulatory guidance.",
    assetAllocation: [
      { name: "Commercial papers", value: 67.1, color: "#DDD6FE" },
      { name: "Treasury bills", value: 32.31, color: "#8B5CF6" },
      { name: "Term deposits", value: 0.59, color: "#5B21B6" },
    ],
  },
};

const DEFAULT_PERFORMANCE: MwmlPerformanceSeries = {
  TODAY: [
    { label: "A", value: 100 },
    { label: "B", value: 102 },
    { label: "C", value: 101 },
  ],
  "1M": [
    { label: "W1", value: 99 },
    { label: "W2", value: 101 },
    { label: "W3", value: 100 },
    { label: "W4", value: 103 },
  ],
  "3M": [
    { label: "M1", value: 98 },
    { label: "M2", value: 100 },
    { label: "M3", value: 102 },
  ],
  "6M": [
    { label: "M1", value: 96 },
    { label: "M2", value: 98 },
    { label: "M3", value: 99 },
    { label: "M4", value: 101 },
    { label: "M5", value: 102 },
    { label: "M6", value: 103 },
  ],
  "1Y": [
    { label: "Q1", value: 95 },
    { label: "Q2", value: 97 },
    { label: "Q3", value: 100 },
    { label: "Q4", value: 102 },
  ],
};

function genericInvestDetail(
  productId: string,
  title: string,
): MwmlProductInvestDetail {
  const short = title.replace(/\s*\([^)]+\)\s*$/, "").trim();
  return {
    productId,
    trendLabel: "↑ +0.2% in this past month.",
    performance: DEFAULT_PERFORMANCE,
    effectiveYield: "—",
    benchmark: "Composite benchmark",
    minimumInvestment: "10,000",
    navPerUnit: 100,
    fundSummary: `${title} (${short}) is offered by Meristem Wealth Management. This summary is illustrative; refer offering documents for full terms, risks, and objectives before investing.`,
    assetAllocation: [
      { name: "Core allocation", value: 72, color: "#DDD6FE" },
      { name: "Satellite", value: 28, color: "#8B5CF6" },
    ],
  };
}

export function getMwmlProductInvestDetail(
  productId: string,
): MwmlProductInvestDetail {
  const known = INVEST_BY_PRODUCT[productId];
  if (known) return known;
  const info = getMwmlProductInfo(productId);
  return genericInvestDetail(
    productId,
    info?.title ?? "Investment product",
  );
}

export const MWML_PERFORMANCE_PERIOD_LABELS: Record<
  MwmlPerformancePeriod,
  string
> = {
  TODAY: "TODAY",
  "1M": "1M",
  "3M": "3M",
  "6M": "6M",
  "1Y": "1Y",
};
