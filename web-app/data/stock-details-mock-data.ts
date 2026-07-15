export interface StockStats {
  bestBidPrice: number;
  bestOfferPrice: number;
  bestBidQuantity: number;
  bestOfferQuantity: number;
  closingPrice: number;
  highestPrice: number;
  bidDepth: number;
  openingPrice: number;
  quantityTraded: number;
  priceChange: number;
  percentageChange: number;
  valueTraded: number;
  volumeTraded: number;
  offerDepth: number;
}

export interface FinancialSection {
  bestBidPrice: number;
  bestOfferPrice: number;
  bestBidQuantity: number;
  bestOfferQuantity: number;
  closingPrice: number;
  highestPrice: number;
  bidDepth: number;
  openingPrice: number;
  quantityTraded: number;
  priceChange: number;
  percentageChange: number;
  valueTraded: number;
  volumeTraded: number;
  offerDepth: number;
}

export interface StockFinancials {
  trades: FinancialSection;
  bids: FinancialSection;
  offers: FinancialSection;
}

export interface StockChartDataPoint {
  date: string;
  price: number;
  time?: string;
}

export type StockTimePeriod = "1D" | "1W" | "1M" | "6M" | "1Y" | "5Y" | "All";

export interface CompanyFinancials {
  revenue: number;
  netIncome: number;
  epsTTM: number;
  peTrailing: number;
  forwardPE: number;
  bookValuePerShare: number;
}

export interface DividendRecord {
  year: string;
  amountPerShare: number;
  paymentDate: string;
}

export interface NewsItem {
  title: string;
  source: string;
  date: string;
}

export interface PerformanceMetrics {
  week52Low: number;
  week52High: number;
  marketCap: number;
}

export interface StockDetailData {
  symbol: string;
  about: string;
  stats: StockStats;
  chartData: Record<StockTimePeriod, StockChartDataPoint[]>;
  sharePrice: number;
  minShares: number;
  processingFee: number;
  financials: StockFinancials;
  companyFinancials: CompanyFinancials;
  dividendHistory: DividendRecord[];
  news: NewsItem[];
  performanceMetrics: PerformanceMetrics;
}

const seededRandom = (seed: number): number => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

const generateChartData = (
  basePrice: number,
  volatility: number = 0.05
): Record<StockTimePeriod, StockChartDataPoint[]> => {
  let seedCounter = Math.round(basePrice * 100);
  const deterministicVariation = (price: number, vol: number) => {
    seedCounter++;
    const rand = seededRandom(seedCounter);
    return price * (1 + (rand - 0.5) * vol);
  };

  return {
    "1D": [
      {
        date: "Mon, 15",
        price: deterministicVariation(basePrice, volatility),
        time: "9:00 am",
      },
      {
        date: "Tue, 16",
        price: deterministicVariation(basePrice, volatility),
        time: "10:00 am",
      },
      {
        date: "Wed, 17",
        price: deterministicVariation(basePrice, volatility),
        time: "11:00 am",
      },
      {
        date: "Thu, 18",
        price: deterministicVariation(basePrice, volatility),
        time: "12:00 pm",
      },
      { date: "Fri, 19", price: basePrice, time: "10:35 am" },
    ],
    "1W": [
      {
        date: "Mon, 15",
        price: deterministicVariation(basePrice * 0.96, volatility),
      },
      {
        date: "Tue, 16",
        price: deterministicVariation(basePrice * 0.97, volatility),
      },
      {
        date: "Wed, 17",
        price: deterministicVariation(basePrice * 0.98, volatility),
      },
      {
        date: "Thu, 18",
        price: deterministicVariation(basePrice * 0.99, volatility),
      },
      { date: "Fri, 19", price: basePrice },
    ],
    "1M": [
      {
        date: "Week 1",
        price: deterministicVariation(basePrice * 0.92, volatility),
      },
      {
        date: "Week 2",
        price: deterministicVariation(basePrice * 0.95, volatility),
      },
      {
        date: "Week 3",
        price: deterministicVariation(basePrice * 0.97, volatility),
      },
      { date: "Week 4", price: basePrice },
    ],
    "6M": [
      {
        date: "Jun",
        price: deterministicVariation(basePrice * 0.85, volatility),
      },
      {
        date: "Jul",
        price: deterministicVariation(basePrice * 0.88, volatility),
      },
      {
        date: "Aug",
        price: deterministicVariation(basePrice * 0.9, volatility),
      },
      {
        date: "Sep",
        price: deterministicVariation(basePrice * 0.93, volatility),
      },
      {
        date: "Oct",
        price: deterministicVariation(basePrice * 0.96, volatility),
      },
      { date: "Nov", price: basePrice },
    ],
    "1Y": [
      {
        date: "Dec '24",
        price: deterministicVariation(basePrice * 0.75, volatility),
      },
      {
        date: "Feb '25",
        price: deterministicVariation(basePrice * 0.8, volatility),
      },
      {
        date: "Apr '25",
        price: deterministicVariation(basePrice * 0.85, volatility),
      },
      {
        date: "Jun '25",
        price: deterministicVariation(basePrice * 0.9, volatility),
      },
      {
        date: "Aug '25",
        price: deterministicVariation(basePrice * 0.95, volatility),
      },
      { date: "Nov '25", price: basePrice },
    ],
    "5Y": [
      {
        date: "2020",
        price: deterministicVariation(basePrice * 0.5, volatility),
      },
      {
        date: "2021",
        price: deterministicVariation(basePrice * 0.6, volatility),
      },
      {
        date: "2022",
        price: deterministicVariation(basePrice * 0.7, volatility),
      },
      {
        date: "2023",
        price: deterministicVariation(basePrice * 0.85, volatility),
      },
      {
        date: "2024",
        price: deterministicVariation(basePrice * 0.95, volatility),
      },
      { date: "2025", price: basePrice },
    ],
    All: [
      {
        date: "2018",
        price: deterministicVariation(basePrice * 0.35, volatility),
      },
      {
        date: "2019",
        price: deterministicVariation(basePrice * 0.45, volatility),
      },
      {
        date: "2020",
        price: deterministicVariation(basePrice * 0.5, volatility),
      },
      {
        date: "2021",
        price: deterministicVariation(basePrice * 0.6, volatility),
      },
      {
        date: "2022",
        price: deterministicVariation(basePrice * 0.7, volatility),
      },
      {
        date: "2023",
        price: deterministicVariation(basePrice * 0.85, volatility),
      },
      {
        date: "2024",
        price: deterministicVariation(basePrice * 0.95, volatility),
      },
      { date: "2025", price: basePrice },
    ],
  };
};

const generateStats = (basePrice: number): StockStats => {
  const variation = basePrice * 0.02;
  let seed = Math.round(basePrice * 1000);
  const nextRand = () => {
    seed++;
    return seededRandom(seed);
  };
  return {
    bestBidPrice: +(basePrice - variation * 0.5).toFixed(2),
    bestOfferPrice: +(basePrice + variation * 0.5).toFixed(2),
    bestBidQuantity: Math.floor(nextRand() * 500000) + 100000,
    bestOfferQuantity: Math.floor(nextRand() * 100000) + 10000,
    closingPrice: +basePrice.toFixed(2),
    highestPrice: +(basePrice + variation).toFixed(2),
    bidDepth: Math.floor(nextRand() * 5000000) + 1000000,
    openingPrice: +(basePrice - variation * 0.3).toFixed(2),
    quantityTraded: Math.floor(nextRand() * 2000) + 500,
    priceChange: +(nextRand() * 2 - 0.5).toFixed(2),
    percentageChange: +(nextRand() * 5).toFixed(2),
    valueTraded: Math.floor(nextRand() * 300000000) + 100000000,
    volumeTraded: Math.floor(nextRand() * 10000000) + 5000000,
    offerDepth: Math.floor(nextRand() * 5000000) + 1000000,
  };
};

const generateFinancialSection = (
  basePrice: number,
  seedOffset: number
): FinancialSection => {
  const variation = basePrice * 0.02;
  let seed = Math.round(basePrice * 1000) + seedOffset;
  const nextRand = () => {
    seed++;
    return seededRandom(seed);
  };
  return {
    bestBidPrice: +(basePrice - variation * 0.5 + nextRand() * 0.1).toFixed(2),
    bestOfferPrice: +(basePrice + variation * 0.5 + nextRand() * 0.1).toFixed(
      2
    ),
    bestBidQuantity: Math.floor(nextRand() * 500000) + 100000,
    bestOfferQuantity: Math.floor(nextRand() * 100000) + 10000,
    closingPrice: +(basePrice + nextRand() * 0.05).toFixed(2),
    highestPrice: +(basePrice + variation + nextRand() * 0.1).toFixed(2),
    bidDepth: Math.floor(nextRand() * 5000000) + 1000000,
    openingPrice: +(basePrice - variation * 0.3 + nextRand() * 0.05).toFixed(2),
    quantityTraded: Math.floor(nextRand() * 2000) + 500,
    priceChange: +(nextRand() * 2 - 0.5).toFixed(2),
    percentageChange: +(nextRand() * 5).toFixed(2),
    valueTraded: Math.floor(nextRand() * 300000000) + 100000000,
    volumeTraded: Math.floor(nextRand() * 10000000) + 5000000,
    offerDepth: Math.floor(nextRand() * 5000000) + 1000000,
  };
};

const generateFinancials = (basePrice: number): StockFinancials => ({
  trades: generateFinancialSection(basePrice, 0),
  bids: generateFinancialSection(basePrice, 1000),
  offers: generateFinancialSection(basePrice, 2000),
});

const generateCompanyFinancials = (basePrice: number): CompanyFinancials => {
  let seed = Math.round(basePrice * 7919);
  const nextRand = () => {
    seed++;
    return seededRandom(seed);
  };
  const revenue = (basePrice * (800 + nextRand() * 400)) / 1000;
  const netIncome = revenue * (0.15 + nextRand() * 0.15);
  const epsTTM = +(basePrice / (8 + nextRand() * 10)).toFixed(2);
  const peTrailing = +(basePrice / epsTTM).toFixed(1);
  const forwardPE = +(peTrailing * (0.85 + nextRand() * 0.2)).toFixed(1);
  const bookValuePerShare = +(basePrice * (0.6 + nextRand() * 0.5)).toFixed(2);
  return {
    revenue: +revenue.toFixed(2),
    netIncome: +netIncome.toFixed(2),
    epsTTM,
    peTrailing,
    forwardPE,
    bookValuePerShare,
  };
};

const generateDividendHistory = (basePrice: number): DividendRecord[] => {
  let seed = Math.round(basePrice * 3571);
  const nextRand = () => {
    seed++;
    return seededRandom(seed);
  };
  const months = ["Mar", "Apr", "May", "Jun"];
  return ["2025", "2024", "2023", "2022"].map((year) => ({
    year,
    amountPerShare: +(basePrice * (0.02 + nextRand() * 0.04)).toFixed(2),
    paymentDate: `${months[Math.floor(nextRand() * months.length)]} ${year}`,
  }));
};

const generateNews = (symbol: string, about: string): NewsItem[] => {
  const companyName = about.split(".")[0];
  return [
    {
      title: `${companyName} announces Q3 earnings results`,
      source: "NGX Market News",
      date: "2 days ago",
    },
    {
      title: `${symbol} shares react to sector-wide trading activity`,
      source: "Business Day",
      date: "5 days ago",
    },
    {
      title: `Analysts weigh in on ${companyName}'s growth outlook`,
      source: "Nairametrics",
      date: "1 week ago",
    },
  ];
};

const generatePerformanceMetrics = (basePrice: number): PerformanceMetrics => {
  let seed = Math.round(basePrice * 5237);
  const nextRand = () => {
    seed++;
    return seededRandom(seed);
  };
  const week52Low = +(basePrice * (0.6 + nextRand() * 0.15)).toFixed(2);
  const week52High = +(basePrice * (1.1 + nextRand() * 0.35)).toFixed(2);
  const sharesOutstanding = Math.floor(1_000_000_000 + nextRand() * 20_000_000_000);
  const marketCap = +(basePrice * sharesOutstanding).toFixed(2);
  return { week52Low, week52High, marketCap };
};

const generateStockData = (
  symbol: string,
  about: string,
  basePrice: number,
  minShares: number = 300
): StockDetailData => ({
  symbol,
  about,
  stats: generateStats(basePrice),
  chartData: generateChartData(basePrice),
  sharePrice: basePrice,
  minShares,
  processingFee: 150,
  financials: generateFinancials(basePrice),
  companyFinancials: generateCompanyFinancials(basePrice),
  dividendHistory: generateDividendHistory(basePrice),
  news: generateNews(symbol, about),
  performanceMetrics: generatePerformanceMetrics(basePrice),
});

const stanbicStats: StockStats = {
  bestBidPrice: 28.55,
  bestOfferPrice: 28.6,
  bestBidQuantity: 304802,
  bestOfferQuantity: 50199,
  closingPrice: 28.6,
  highestPrice: 28.95,
  bidDepth: 4218790,
  openingPrice: 27.7,
  quantityTraded: 800,
  priceChange: 0.9,
  percentageChange: 3.25,
  valueTraded: 230364911.1,
  volumeTraded: 8102667,
  offerDepth: 3643729,
};

export const stockDetailsData: Record<string, StockDetailData> = {
  STANBIC: {
    symbol: "STANBIC",
    about:
      "Stanbic IBTC Holdings PLC is a Nigerian financial services group and a member of the Standard Bank Group. Its operations span commercial banking, investment banking, asset management, pensions, and stockbroking.",
    stats: stanbicStats,
    chartData: generateChartData(100.4),
    sharePrice: 100.4,
    minShares: 300,
    processingFee: 150,
    financials: {
      trades: { ...stanbicStats },
      bids: { ...stanbicStats },
      offers: { ...stanbicStats },
    },
    companyFinancials: generateCompanyFinancials(100.4),
    dividendHistory: generateDividendHistory(100.4),
    news: generateNews(
      "STANBIC",
      "Stanbic IBTC Holdings PLC is a Nigerian financial services group and a member of the Standard Bank Group."
    ),
    performanceMetrics: generatePerformanceMetrics(100.4),
  },
  SEPLAT: generateStockData(
    "SEPLAT",
    "Seplat Energy Plc is a leading Nigerian independent oil and gas company. The company engages in oil and gas exploration and production, with assets in the Niger Delta region.",
    5450.0,
    50
  ),
  JAIZBANK: generateStockData(
    "JAIZBANK",
    "Jaiz Bank Plc is Nigeria's first fully-fledged non-interest bank. It operates under Islamic banking principles, offering Sharia-compliant financial products and services.",
    36.95,
    500
  ),
  JAIZ: generateStockData(
    "JAIZ",
    "Jaiz Bank Plc is Nigeria's first fully-fledged non-interest bank. It operates under Islamic banking principles, offering Sharia-compliant financial products and services.",
    36.95,
    500
  ),
  UNILEVER: generateStockData(
    "UNILEVER",
    "Unilever Nigeria Plc is a consumer goods company that manufactures and markets food, home care, and personal care products. It is a subsidiary of Unilever PLC.",
    56.85,
    200
  ),
  ZENITHBANK: generateStockData(
    "ZENITHBANK",
    "Zenith Bank Plc is one of Nigeria's largest commercial banks. It provides various banking and financial products and services to individuals and corporate customers.",
    57.3,
    300
  ),
  OANDO: generateStockData(
    "OANDO",
    "Oando Plc is a leading indigenous energy group operating across the energy value chain. It engages in oil and gas exploration, production, and marketing.",
    55.1,
    300
  ),
  VITAFOAM: generateStockData(
    "VITAFOAM",
    "Vitafoam Nigeria Plc manufactures and distributes foam and other related products. It is one of the leading foam manufacturers in Nigeria and West Africa.",
    74.0,
    200
  ),
  GTCO: generateStockData(
    "GTCO",
    "Guaranty Trust Holding Company Plc is a leading financial services group in Nigeria. It offers commercial banking, asset management, and pension fund administration.",
    85.95,
    200
  ),
  IKEJAHOTEL: generateStockData(
    "IKEJAHOTEL",
    "Ikeja Hotel Plc operates the Sheraton Lagos Hotel, one of the premier hotels in Nigeria. It provides accommodation, conferencing, and hospitality services.",
    17.8,
    500
  ),
  TANTALIZER: generateStockData(
    "TANTALIZER",
    "Tantalizers Plc is a quick-service restaurant company in Nigeria. It operates a chain of fast-food restaurants offering local and continental cuisines.",
    2.68,
    1000
  ),
  DANGCEM: generateStockData(
    "DANGCEM",
    "Dangote Cement Plc is Africa's largest cement producer. It operates cement plants across Africa and is a subsidiary of the Dangote Group.",
    425.0,
    50
  ),
  DANGOTE: generateStockData(
    "DANGOTE",
    "Dangote Cement Plc is Africa's largest cement producer. It operates cement plants across Africa and is a subsidiary of the Dangote Group.",
    425.0,
    50
  ),
  VETBANK: generateStockData(
    "VETBANK",
    "Vetiva Banking ETF is an exchange-traded fund that tracks the performance of the banking sector on the Nigerian Stock Exchange.",
    13.2,
    500
  ),
  CUTIX: generateStockData(
    "CUTIX",
    "Cutix Plc manufactures electrical cables and wires in Nigeria. It is one of the leading cable manufacturers in the country.",
    3.89,
    1000
  ),
  CADBURY: generateStockData(
    "CADBURY",
    "Cadbury Nigeria Plc is a food and beverage company that manufactures confectionery, beverages, and food products. It is a subsidiary of Mondelēz International.",
    58.65,
    200
  ),
  AIICO: generateStockData(
    "AIICO",
    "AIICO Insurance Plc is one of Nigeria's leading insurance companies. It offers life, health, and general insurance products and services.",
    1.81,
    2000
  ),
  DUNLOP: generateStockData(
    "DUNLOP",
    "Dunlop Nigeria Plc, formerly DN Tyre & Rubber Plc, manufactures and sells tyres and tubes for various vehicles in Nigeria.",
    0.2,
    5000
  ),
  BERGER: generateStockData(
    "BERGER",
    "Berger Paints Nigeria Plc is a leading paint manufacturing company in Nigeria. It produces decorative and industrial paints.",
    31.4,
    300
  ),
  ARADEL: generateStockData(
    "ARADEL",
    "Aradel Holdings Plc is an independent Nigerian oil and gas company engaged in exploration, development, and production of crude oil.",
    530.0,
    50
  ),
  ACCESSCORP: generateStockData(
    "ACCESSCORP",
    "Access Holdings Plc is a diversified financial services holding company in Nigeria. It owns Access Bank and other financial subsidiaries.",
    22.1,
    500
  ),
  ABCTRANS: generateStockData(
    "ABCTRANS",
    "Associated Bus Company Plc operates public transportation services in Lagos, Nigeria. It provides bus transit services across the metropolis.",
    3.91,
    1000
  ),
  ACADEMY: generateStockData(
    "ACADEMY",
    "Academy Press Plc is a printing and publishing company in Nigeria. It provides commercial printing, publishing, and educational materials.",
    8.19,
    500
  ),
  MAYBAKER: generateStockData(
    "MAYBAKER",
    "May & Baker Nigeria Plc is a pharmaceutical company that manufactures and markets pharmaceutical, healthcare, and food products.",
    16.9,
    500
  ),
  AFRINSURE: generateStockData(
    "AFRINSURE",
    "African Alliance Insurance Plc provides life and non-life insurance products and services in Nigeria.",
    0.2,
    5000
  ),
  AFRIPRUD: generateStockData(
    "AFRIPRUD",
    "Africa Prudential Plc is a technology-driven company offering share registration and investor services in Nigeria.",
    16.25,
    500
  ),
  AIRTELAFRI: generateStockData(
    "AIRTELAFRI",
    "Airtel Africa Plc is a leading telecommunications company operating across Africa. It provides mobile voice, data, and mobile money services.",
    2310.5,
    20
  ),
  ALEX: generateStockData(
    "ALEX",
    "Aluminium Extrusion Industries Plc manufactures aluminium products including extrusions, sheets, and coils in Nigeria.",
    7.15,
    500
  ),
  FCMB: generateStockData(
    "FCMB",
    "FCMB Group Plc is a financial services holding company in Nigeria. It provides banking, investment management, and trustee services.",
    9.2,
    500
  ),
  AUSTINLAZ: generateStockData(
    "AUSTINLAZ",
    "Austin Laz & Company Plc is involved in construction and civil engineering works in Nigeria.",
    2.45,
    1000
  ),
  CAP: generateStockData(
    "CAP",
    "Chemical and Allied Products Plc manufactures and markets paints, coatings, and specialty products in Nigeria. It is affiliated with Akzo Nobel.",
    55.75,
    200
  ),
  CAVERTON: generateStockData(
    "CAVERTON",
    "Caverton Offshore Support Group Plc provides marine and aviation logistics services to the oil and gas industry in Nigeria.",
    7.1,
    500
  ),
  CHAMPION: generateStockData(
    "CHAMPION",
    "Champion Breweries Plc manufactures and markets beer and other beverages in Nigeria. It is a subsidiary of Heineken.",
    14.55,
    500
  ),
  CONHALLPLC: generateStockData(
    "CONHALLPLC",
    "Consolidated Hallmark Insurance Plc provides general and life insurance services in Nigeria.",
    3.0,
    1000
  ),
  PRESTIGE: generateStockData(
    "PRESTIGE",
    "Prestige Assurance Plc offers general insurance products including fire, motor, marine, and liability insurance in Nigeria.",
    1.3,
    2000
  ),
  CWG: generateStockData(
    "CWG",
    "CWG Plc is an information and communications technology company in Nigeria. It provides IT infrastructure, software solutions, and managed services.",
    16.7,
    500
  ),
  ELLAHLAKES: generateStockData(
    "ELLAHLAKES",
    "Ellah Lakes Plc is an agricultural company engaged in oil palm cultivation and processing in Nigeria.",
    10.4,
    500
  ),
  ETI: generateStockData(
    "ETI",
    "Ecobank Transnational Incorporated is a pan-African banking conglomerate with presence in 33 African countries.",
    31.0,
    300
  ),
  EUNISELL: generateStockData(
    "EUNISELL",
    "Eunisell Interlinked Plc distributes specialty chemicals and fluids for the oil and gas, marine, and industrial sectors.",
    13.5,
    500
  ),
  TOTAL: generateStockData(
    "TOTAL",
    "TotalEnergies Marketing Nigeria Plc markets and distributes petroleum products and lubricants in Nigeria.",
    705.0,
    30
  ),
  NEIMETH: generateStockData(
    "NEIMETH",
    "Neimeth International Pharmaceuticals Plc manufactures and markets pharmaceutical products in Nigeria.",
    9.0,
    500
  ),
  NESTLE: generateStockData(
    "NESTLE",
    "Nestlé Nigeria Plc manufactures and markets food products including Maggi, Milo, Nescafé, and Golden Morn. It is a subsidiary of Nestlé S.A.",
    1500.0,
    20
  ),
  OKOMUOIL: generateStockData(
    "OKOMUOIL",
    "Okomu Oil Palm Company Plc cultivates oil palm and rubber plantations and processes palm oil and rubber in Nigeria.",
    800.0,
    30
  ),
  STERLINGNG: generateStockData(
    "STERLINGNG",
    "Sterling Financial Holdings Company Plc is a financial services holding company in Nigeria.",
    5.8,
    500
  ),
  NSLTECH: generateStockData(
    "NSLTECH",
    "Secure Electronic Technology Plc provides secure printing and technology solutions in Nigeria.",
    0.93,
    2000
  ),
  THOMASWY: generateStockData(
    "THOMASWY",
    "Thomas Wyatt Nigeria Plc is involved in real estate development and property management in Nigeria.",
    3.27,
    1000
  ),
  TRANSEXPR: generateStockData(
    "TRANSEXPR",
    "Trans-Nationwide Express Plc provides courier and logistics services across Nigeria.",
    2.15,
    1000
  ),
  UBA: generateStockData(
    "UBA",
    "United Bank for Africa Plc is a pan-African financial services group with presence in 20 African countries and offices in major financial centers globally.",
    39.6,
    300
  ),
  REGALINS: generateStockData(
    "REGALINS",
    "Regency Alliance Insurance Plc offers general insurance products and services in Nigeria.",
    0.89,
    2000
  ),
  UNITYBNK: generateStockData(
    "UNITYBNK",
    "Unity Bank Plc is a commercial bank in Nigeria offering retail and corporate banking services.",
    1.51,
    2000
  ),
  MTNN: generateStockData(
    "MTNN",
    "MTN Nigeria Communications Plc is Nigeria's largest telecommunications company, providing mobile voice, data, and digital services.",
    390.0,
    50
  ),
  UPDCREIT: generateStockData(
    "UPDCREIT",
    "UPDC Real Estate Investment Trust is a Nigerian REIT focused on income-generating real estate assets.",
    7.2,
    500
  ),
  WEMABANK: generateStockData(
    "WEMABANK",
    "Wema Bank Plc is a commercial bank in Nigeria known for its digital banking platform, ALAT.",
    16.0,
    500
  ),
  TRIPPLEG: generateStockData(
    "TRIPPLEG",
    "Tripple Gee & Company Plc is a printing and packaging company in Nigeria.",
    3.26,
    1000
  ),
  STACO: generateStockData(
    "STACO",
    "Staco Insurance Plc provides general insurance products and services in Nigeria.",
    0.48,
    5000
  ),
  RTBRISCOE: generateStockData(
    "RTBRISCOE",
    "R.T. Briscoe Nigeria Plc is involved in the sale and service of motor vehicles and equipment in Nigeria.",
    3.85,
    1000
  ),
  ROYALEX: generateStockData(
    "ROYALEX",
    "Royal Exchange Plc is a diversified financial services company offering insurance, asset management, and healthcare services.",
    1.36,
    2000
  ),
  RONCHESS: generateStockData(
    "RONCHESS",
    "Ronchess Global Resources Plc is involved in oil and gas exploration and production in Nigeria.",
    81.0,
    200
  ),
  PHARMDEKO: generateStockData(
    "PHARMDEKO",
    "Pharma-Deko Plc manufactures and markets pharmaceutical products in Nigeria.",
    1.83,
    2000
  ),
  OMATEK: generateStockData(
    "OMATEK",
    "Omatek Ventures Plc assembles and distributes computers and IT equipment in Nigeria.",
    1.33,
    2000
  ),
  NPFMCRFBK: generateStockData(
    "NPFMCRFBK",
    "NPF Microfinance Bank Plc provides microfinance banking services primarily to police personnel and the general public.",
    12.38,
    500
  ),
  NIDF: generateStockData(
    "NIDF",
    "Chapel Hill Denham Nigeria Infrastructure Debt Fund invests in infrastructure debt instruments in Nigeria.",
    116.0,
    100
  ),
  NGXGROUP: generateStockData(
    "NGXGROUP",
    "Nigerian Exchange Group Plc operates the Nigerian Stock Exchange and provides related capital market services.",
    66.0,
    200
  ),
  MRS: generateStockData(
    "MRS",
    "MRS Oil Nigeria Plc markets and distributes petroleum products in Nigeria.",
    155.9,
    100
  ),
  MECURE: generateStockData(
    "MECURE",
    "Mecure Industries Plc manufactures and sells metal products in Nigeria.",
    13.0,
    500
  ),
  LIVESTOCK: generateStockData(
    "LIVESTOCK",
    "Livestock Feeds Plc manufactures and markets animal feeds in Nigeria.",
    9.7,
    500
  ),
};

export function getStockDetails(symbol: string): StockDetailData | null {
  const upperSymbol = symbol.toUpperCase();
  return stockDetailsData[upperSymbol] || null;
}
