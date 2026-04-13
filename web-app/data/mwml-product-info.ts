/**
 * MWML product detail content for the info dialog.
 * Change `videoUrl` per product to use a different YouTube link; omit to use the default.
 */

export const MWML_PRODUCT_DEFAULT_VIDEO_URL =
  "https://www.youtube.com/watch?v=L2mvGrGakcI";

export const MWML_PRODUCT_REGULATORY_DISCLAIMER =
  "Meristem Wealth Management Limited is licensed and regulated by the Security and Exchange Commission";

export interface MwmlProductInfoDetail {
  productId: string;
  /** Dialog heading (centered) */
  title: string;
  /** Intro paragraph (centered) */
  description: string;
  highlights: string[];
  /** Optional; defaults to MWML_PRODUCT_DEFAULT_VIDEO_URL */
  videoUrl?: string;
}

const PRODUCT_INFO_RECORD: Record<string, MwmlProductInfoDetail> = {
  mmf: {
    productId: "mmf",
    title: "Money Market Fund",
    description:
      "Meristem Money Market Fund (MMMF) aims to provide steady income to investors through short-term, high-quality money market instruments in Nigerian Naira.",
    highlights: [
      "Maintain steady income",
      "Preserve your capital",
      "Benefit from distributed interest",
      "SEC-regulated and managed",
    ],
  },
  fif: {
    productId: "fif",
    title: "Fixed Income Fund",
    description:
      "Meristem Fixed Income Fund is designed for investors seeking steady returns through a diversified portfolio of high-quality fixed-income securities in Nigerian Naira.",
    highlights: [
      "Invests in FGN, corporate, and state bonds",
      "Diversified bond portfolio",
      "SEC-regulated and managed",
      "Capital growth & steady income",
    ],
  },
  dmf: {
    productId: "dmf",
    title: "Dollar Mutual Fund",
    description:
      "Meristem Dollar Fund (MDF) is for investors who want long-term capital preservation, liquidity, and diversified exposure to USD-denominated securities.",
    highlights: [
      "Sovereign and corporate Eurobonds",
      "Diversified USD-denominated portfolio",
      "SEC-regulated and managed",
      "Capital preservation with liquidity",
    ],
  },
  emf: {
    productId: "emf",
    title: "Equity Market Fund",
    description:
      "Meristem Equity Market Fund (MEMF) is for investors who want long-term capital growth by investing in carefully selected stocks on the Nigerian Exchange.",
    highlights: [
      "Long term capital appreciation",
      "Outperformance potential through research",
      "SEC-regulated and managed",
      "Actively managed portfolio of NGX stocks",
    ],
  },
  "fix-tip": {
    productId: "fix-tip",
    title: "Fixed Term Investment Portfolio (FIX-TIP)",
    description:
      "FIX-TIP offers a structured, fixed-tenor allocation designed for investors who prefer defined maturity dates and transparent portfolio objectives.",
    highlights: [
      "Clear fixed investment horizon",
      "Professionally managed allocation",
      "Suited for planned financial goals",
      "SEC-regulated and managed",
    ],
  },
  tlip: {
    productId: "tlip",
    title: "Treasury Linked Investment Portfolio",
    description:
      "Treasury Linked Investment Portfolio focuses on high-quality, government-linked instruments aimed at stability and predictable income characteristics.",
    highlights: [
      "Exposure to sovereign-linked paper",
      "Emphasis on capital preservation",
      "Liquidity aligned with portfolio mandate",
      "SEC-regulated and managed",
    ],
  },
  meep: {
    productId: "meep",
    title: "Ethical Earnings Portfolio (MEEP)",
    description:
      "MEEP caters to ethically conscious investors seeking competitive returns within a framework that emphasises responsible investment considerations.",
    highlights: [
      "Ethical screening aligned with mandate",
      "Diversified multi-asset approach",
      "Regular reporting and transparency",
      "SEC-regulated and managed",
    ],
  },
  "m-dip": {
    productId: "m-dip",
    title: "Dollar Investment Portfolio (M-DIP)",
    description:
      "M-DIP provides exposure to USD assets for investors looking to hedge currency risk or hold long-term dollar-denominated growth positions.",
    highlights: [
      "USD-focused allocation",
      "Diversification across quality issuers",
      "Risk-managed portfolio construction",
      "SEC-regulated and managed",
    ],
  },
  milp: {
    productId: "milp",
    title: "Infrastructure Linked Product (MILP)",
    description:
      "MILP is structured to give investors participation in infrastructure-linked opportunities with clearly defined risk and return expectations.",
    highlights: [
      "Infrastructure-themed exposure",
      "Defined product economics",
      "Suited for medium to long-term horizons",
      "SEC-regulated and managed",
    ],
  },
  reap: {
    productId: "reap",
    title: "Real Estate Advantage Portfolio (REAP)",
    description:
      "REAP targets investors seeking exposure to real-estate-linked instruments and strategies within a regulated wealth-management structure.",
    highlights: [
      "Real-estate-linked investment focus",
      "Professional portfolio oversight",
      "Alignment with stated risk appetite",
      "SEC-regulated and managed",
    ],
  },
  mvetf: {
    productId: "mvetf",
    title: "Value Exchange Traded Products (MVETF)",
    description:
      "MVETF offers exchange-traded access to a value-oriented basket, suited to investors focused on fundamentals and longer-term compounding.",
    highlights: [
      "Listed, exchange-traded structure",
      "Value-style portfolio objective",
      "Intraday liquidity on the exchange",
      "SEC-regulated and managed",
    ],
  },
  mgetf: {
    productId: "mgetf",
    title: "Growth Exchange Traded Products (MGETF)",
    description:
      "MGETF is designed for investors seeking growth-oriented exposure through a diversified exchange-traded product that tracks a growth-focused mandate.",
    highlights: [
      "Growth-oriented underlying basket",
      "Transparent, rules-based approach",
      "Trading flexibility on the exchange",
      "SEC-regulated and managed",
    ],
  },
  "tb-91": {
    productId: "tb-91",
    title: "Treasury Bills — 91 Days",
    description:
      "Meristem Treasury Bill is ideal for investors who want a safe and guaranteed short-term placement backed by the Nigerian government. This option focuses on the 91-day tenor.",
    highlights: [
      "Fixed interest paid upfront at purchase",
      "91-day tenor for short cash cycles",
      "Ideal for safe, short-term cash parking",
      "Backed by the Federal Government via CBN",
    ],
  },
  "tb-182": {
    productId: "tb-182",
    title: "Treasury Bills — 182 Days",
    description:
      "Meristem Treasury Bill is ideal for investors who want a safe and guaranteed short-term placement backed by the Nigerian government. This option focuses on the 182-day tenor.",
    highlights: [
      "Fixed interest paid upfront at purchase",
      "182-day tenor balances yield and duration",
      "Ideal for safe, short-term cash parking",
      "Backed by the Federal Government via CBN",
    ],
  },
  "tb-365": {
    productId: "tb-365",
    title: "Treasury Bills — 365 Days",
    description:
      "Meristem Treasury Bill is ideal for investors who want a safe and guaranteed short-term placement backed by the Nigerian government. This option focuses on the 365-day tenor.",
    highlights: [
      "Fixed interest paid upfront at purchase",
      "364/365-day tenor for higher yield potential",
      "Ideal for safe, short-term cash parking",
      "Backed by the Federal Government via CBN",
    ],
  },
};

export function getMwmlProductInfo(
  productId: string,
): MwmlProductInfoDetail | undefined {
  return PRODUCT_INFO_RECORD[productId];
}

export function getMwmlProductVideoUrl(detail: MwmlProductInfoDetail): string {
  return detail.videoUrl?.trim() || MWML_PRODUCT_DEFAULT_VIDEO_URL;
}

export function youtubeWatchUrlToEmbed(watchUrl: string): string {
  try {
    const u = new URL(watchUrl);
    let id = "";
    if (u.hostname === "youtu.be" || u.hostname.endsWith(".youtu.be")) {
      id = u.pathname.replace(/^\//, "").split(/[/?#]/)[0] || "";
    } else if (
      u.hostname.includes("youtube.com") &&
      u.pathname.startsWith("/embed/")
    ) {
      return watchUrl;
    } else if (u.searchParams.has("v")) {
      id = u.searchParams.get("v") || "";
    }
    return id
      ? `https://www.youtube.com/embed/${id}?rel=0`
      : watchUrl;
  } catch {
    return watchUrl;
  }
}
