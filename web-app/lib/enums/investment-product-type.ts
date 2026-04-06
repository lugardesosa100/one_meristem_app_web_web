/**
 * Enum representing the type of investment product.
 * Used to determine which backend API endpoints to call
 * for preview and creation of investments.
 *
 * Each product category has its own set of endpoints.
 * Only FIXED_DEPOSIT is currently integrated.
 */
export enum InvestmentProductType {
  FIXED_DEPOSIT = "FIXED_DEPOSIT",
  DISCOUNTED_INSTRUMENT = "DISCOUNTED_INSTRUMENT",
  MUTUAL_FUND = "MUTUAL_FUND",
  ETHICAL_EARNINGS = "ETHICAL_EARNINGS",
  REAL_ESTATE = "REAL_ESTATE",
}

/** Map parent product slug → InvestmentProductType */
const SLUG_TO_TYPE: Record<string, InvestmentProductType> = {
  "fixed-deposits": InvestmentProductType.FIXED_DEPOSIT,
  "discounted-investment": InvestmentProductType.DISCOUNTED_INSTRUMENT,
  "mutual-funds": InvestmentProductType.MUTUAL_FUND,
  "ethical-earnings": InvestmentProductType.ETHICAL_EARNINGS,
  "real-estate": InvestmentProductType.REAL_ESTATE,
};

/**
 * Resolve an InvestmentProductType from a parent product slug.
 * Returns undefined if the slug is not recognised.
 */
export function resolveProductType(
  slug: string,
): InvestmentProductType | undefined {
  return SLUG_TO_TYPE[slug];
}

/** Product types that currently have preview + create API integration */
export const INTEGRATED_PRODUCT_TYPES = new Set<InvestmentProductType>([
  InvestmentProductType.FIXED_DEPOSIT,
  InvestmentProductType.ETHICAL_EARNINGS,
  InvestmentProductType.MUTUAL_FUND,
]);
