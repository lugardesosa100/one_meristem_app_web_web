export interface MwmlInvestProduct {
  id: string;
  label: string;
  uuid?: string;
}

export interface MwmlInvestOption {
  id: string;
  title: string;
  description: string;
  sheetTitle: string;
  products: MwmlInvestProduct[];
}

const STRUCTURED_PRODUCT_OFFERINGS: MwmlInvestProduct[] = [
  {
    id: "meep",
    label: "Ethical Earnings Portfolio (MEEP)",
  },
  {
    id: "m-dip",
    label: "Dollar Investment Portfolio (M-DIP)",
  },
  {
    id: "milp",
    label: "Infrastructure Linked Product (MILP)",
  },
  {
    id: "reap",
    label: "Real Estate Advantage Portfolio (REAP)",
  },
];

export const MWML_INVEST_OPTIONS: MwmlInvestOption[] = [
  {
    id: "mutual-fund",
    title: "Mutual Fund",
    description:
      "Invest in a diversified pool of assets managed by professional fund managers.",
    sheetTitle: "Meristem Mutual fund",
    products: [
      { id: "mmf", label: "Money Market Fund" },
      { id: "fif", label: "Fixed Income Fund" },
      { id: "dmf", label: "Dollar Mutual Fund" },
      { id: "emf", label: "Equity Market Fund" },
    ],
  },
  {
    id: "fund-management",
    title: "Fund Management Offering",
    description:
      "Expertly managed investment portfolios designed to help you grow and preserve your wealth.",
    sheetTitle: "Meristem Fund Management Offering",
    products: [
      { id: "fix-tip", label: "Fixed Term Investment Portfolio (FIX-TIP)" },
      {
        id: "tlip",
        label: "Treasury Linked Investment Portfolio",
      },
    ],
  },
  {
    id: "infrastructure",
    title: "Infrastructure Linked Product",
    description:
      "Invest in infrastructure assets that support long-term development and deliver stable returns.",
    sheetTitle: "Meristem Infrastructure Linked Product",
    products: STRUCTURED_PRODUCT_OFFERINGS.map((p) => ({ ...p })),
  },
  {
    id: "etf",
    title: "Exchange Traded Fund",
    description:
      "Access expertly curated portfolios via ETFs, combining diversification and growth potential.",
    sheetTitle: "Meristem Exchange Traded Fund",
    products: [
      { id: "mvetf", label: "Value Exchange Traded Products (MVETF)" },
      { id: "mgetf", label: "Growth Exchanged Traded Products (MGETF)" },
    ],
  },
  {
    id: "structured",
    title: "Structured Product Offering",
    description:
      "Invest in structured products that combine risk management with return opportunities.",
    sheetTitle: "Meristem Structured Product Offering",
    products: STRUCTURED_PRODUCT_OFFERINGS.map((p) => ({ ...p })),
  },
  {
    id: "treasury-bills",
    title: "Treasury Bills",
    description:
      "Access secure, short-term investments with the stability and backing of the government.",
    sheetTitle: "Meristem Treasury Bills",
    products: [
      { id: "tb-91", label: "91 Days" },
      { id: "tb-182", label: "182 Days" },
      { id: "tb-365", label: "365 Days" },
    ],
  },
];
