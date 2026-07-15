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
  EQUITY_MARKET_FUND = "EQUITY_MARKET_FUND",
  FIXED_INCOME_FUND = "FIXED_INCOME_FUND",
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

/** Map plan-level slugs to a more specific product type when needed */
const PLAN_SLUG_TO_TYPE: Record<string, InvestmentProductType> = {
  "equity-market-fund": InvestmentProductType.EQUITY_MARKET_FUND,
  "meristem-equity-market-fund": InvestmentProductType.EQUITY_MARKET_FUND,
  "fixed-income-fund": InvestmentProductType.FIXED_INCOME_FUND,
  "meristem-fixed-income-fund": InvestmentProductType.FIXED_INCOME_FUND,
};

/**
 * Resolve a plan-level product type override.
 * If the plan slug has a specific mapping, use it;
 * otherwise fall back to the parent product type.
 */
export function resolvePlanProductType(
  planSlug: string,
  parentType: InvestmentProductType,
): InvestmentProductType {
  return PLAN_SLUG_TO_TYPE[planSlug] ?? parentType;
}

/** Product types that currently have preview + create API integration */
export const INTEGRATED_PRODUCT_TYPES = new Set<InvestmentProductType>([
  InvestmentProductType.FIXED_DEPOSIT,
  InvestmentProductType.ETHICAL_EARNINGS,
  InvestmentProductType.MUTUAL_FUND,
  InvestmentProductType.EQUITY_MARKET_FUND,
  InvestmentProductType.FIXED_INCOME_FUND,
  InvestmentProductType.DISCOUNTED_INSTRUMENT,
]);

/**
 * Plan slugs that map to discounted-instrument API prefixes.
 * When a plan slug matches, we use the discounted instrument flow
 * instead of the normal invest dialog flow.
 */
export const DISCOUNTED_PLAN_SLUG_TO_PREFIX: Record<string, "mtlip" | "direct-bid"> = {
  mtlip: "mtlip",
  "meristem-mtlip": "mtlip",
  "direct-bid": "direct-bid",
  "meristem-direct-bid": "direct-bid",
};

/** Check if a plan slug is a discounted instrument that uses the sub-product flow */
export function isDiscountedPlanSlug(slug: string): boolean {
  return slug in DISCOUNTED_PLAN_SLUG_TO_PREFIX;
}

/** Get the API prefix for a discounted plan slug */
export function getDiscountedPrefixForSlug(slug: string): "mtlip" | "direct-bid" | undefined {
  return DISCOUNTED_PLAN_SLUG_TO_PREFIX[slug];
}

/**
 * Plan slugs that use the commercial-paper issuer→series picker flow
 * instead of the normal invest dialog flow.
 */
const COMMERCIAL_PAPER_SLUGS = new Set<string>(["commercial-paper", "meristem-commercial-paper"]);

/** Check if a plan slug is commercial paper, which uses the issuer→series sub-product flow */
export function isCommercialPaperSlug(slug: string): boolean {
  return COMMERCIAL_PAPER_SLUGS.has(slug);
}
