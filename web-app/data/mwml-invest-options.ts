export interface MwmlInvestOption {
  id: string;
  title: string;
  description: string;
}

export const MWML_INVEST_OPTIONS: MwmlInvestOption[] = [
  {
    id: "mutual-fund",
    title: "Mutual Fund",
    description:
      "Invest in a diversified pool of assets managed by professional fund managers.",
  },
  {
    id: "fund-management",
    title: "Fund Management Offering",
    description:
      "Expertly managed investment portfolios designed to help you grow and preserve your wealth.",
  },
  {
    id: "infrastructure",
    title: "Infrastructure Linked Product",
    description:
      "Invest in infrastructure assets that support long-term development and deliver stable returns.",
  },
  {
    id: "etf",
    title: "Exchange Traded Fund",
    description:
      "Access expertly curated portfolios via ETFs, combining diversification and growth potential.",
  },
  {
    id: "structured",
    title: "Structured Product Offering",
    description:
      "Invest in structured products that combine risk management with return opportunities.",
  },
  {
    id: "treasury-bills",
    title: "Treasury Bills",
    description:
      "Access secure, short-term investments with the stability and backing of the government.",
  },
];
