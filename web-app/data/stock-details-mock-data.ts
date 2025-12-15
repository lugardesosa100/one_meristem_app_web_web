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

export interface StockChartDataPoint {
  date: string;
  price: number;
  time?: string;
}

export type StockTimePeriod = "1D" | "1W" | "1M" | "6M" | "1Y" | "5Y" | "All";

export interface StockDetailData {
  symbol: string;
  about: string;
  stats: StockStats;
  chartData: Record<StockTimePeriod, StockChartDataPoint[]>;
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

export const stockDetailsData: Record<string, StockDetailData> = {
  STANBIC: {
    symbol: "STANBIC",
    about:
      "Stanbic IBTC Holdings PLC is a Nigerian financial services group and a member of the Standard Bank Group. Its operations span commercial banking, investment banking, asset management, pensions, and stockbroking.",
    stats: {
      ...generateStats(100.4),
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
    },
    chartData: generateChartData(100.4),
  },
  SEPLAT: {
    symbol: "SEPLAT",
    about:
      "Seplat Energy Plc is a leading Nigerian independent oil and gas company. The company engages in oil and gas exploration and production, with assets in the Niger Delta region.",
    stats: generateStats(5450.0),
    chartData: generateChartData(5450.0),
  },
  JAIZBANK: {
    symbol: "JAIZBANK",
    about:
      "Jaiz Bank Plc is Nigeria's first fully-fledged non-interest bank. It operates under Islamic banking principles, offering Sharia-compliant financial products and services.",
    stats: generateStats(36.95),
    chartData: generateChartData(36.95),
  },
  JAIZ: {
    symbol: "JAIZ",
    about:
      "Jaiz Bank Plc is Nigeria's first fully-fledged non-interest bank. It operates under Islamic banking principles, offering Sharia-compliant financial products and services.",
    stats: generateStats(36.95),
    chartData: generateChartData(36.95),
  },
  UNILEVER: {
    symbol: "UNILEVER",
    about:
      "Unilever Nigeria Plc is a consumer goods company that manufactures and markets food, home care, and personal care products. It is a subsidiary of Unilever PLC.",
    stats: generateStats(56.85),
    chartData: generateChartData(56.85),
  },
  ZENITHBANK: {
    symbol: "ZENITHBANK",
    about:
      "Zenith Bank Plc is one of Nigeria's largest commercial banks. It provides various banking and financial products and services to individuals and corporate customers.",
    stats: generateStats(57.3),
    chartData: generateChartData(57.3),
  },
  OANDO: {
    symbol: "OANDO",
    about:
      "Oando Plc is a leading indigenous energy group operating across the energy value chain. It engages in oil and gas exploration, production, and marketing.",
    stats: generateStats(55.1),
    chartData: generateChartData(55.1),
  },
  VITAFOAM: {
    symbol: "VITAFOAM",
    about:
      "Vitafoam Nigeria Plc manufactures and distributes foam and other related products. It is one of the leading foam manufacturers in Nigeria and West Africa.",
    stats: generateStats(74.0),
    chartData: generateChartData(74.0),
  },
  GTCO: {
    symbol: "GTCO",
    about:
      "Guaranty Trust Holding Company Plc is a leading financial services group in Nigeria. It offers commercial banking, asset management, and pension fund administration.",
    stats: generateStats(85.95),
    chartData: generateChartData(85.95),
  },
  IKEJAHOTEL: {
    symbol: "IKEJAHOTEL",
    about:
      "Ikeja Hotel Plc operates the Sheraton Lagos Hotel, one of the premier hotels in Nigeria. It provides accommodation, conferencing, and hospitality services.",
    stats: generateStats(17.8),
    chartData: generateChartData(17.8),
  },
  TANTALIZER: {
    symbol: "TANTALIZER",
    about:
      "Tantalizers Plc is a quick-service restaurant company in Nigeria. It operates a chain of fast-food restaurants offering local and continental cuisines.",
    stats: generateStats(2.68),
    chartData: generateChartData(2.68),
  },
  DANGCEM: {
    symbol: "DANGCEM",
    about:
      "Dangote Cement Plc is Africa's largest cement producer. It operates cement plants across Africa and is a subsidiary of the Dangote Group.",
    stats: generateStats(425.0),
    chartData: generateChartData(425.0),
  },
  DANGOTE: {
    symbol: "DANGOTE",
    about:
      "Dangote Cement Plc is Africa's largest cement producer. It operates cement plants across Africa and is a subsidiary of the Dangote Group.",
    stats: generateStats(425.0),
    chartData: generateChartData(425.0),
  },
  VETBANK: {
    symbol: "VETBANK",
    about:
      "Vetiva Banking ETF is an exchange-traded fund that tracks the performance of the banking sector on the Nigerian Stock Exchange.",
    stats: generateStats(13.2),
    chartData: generateChartData(13.2),
  },
  CUTIX: {
    symbol: "CUTIX",
    about:
      "Cutix Plc manufactures electrical cables and wires in Nigeria. It is one of the leading cable manufacturers in the country.",
    stats: generateStats(3.89),
    chartData: generateChartData(3.89),
  },
  CADBURY: {
    symbol: "CADBURY",
    about:
      "Cadbury Nigeria Plc is a food and beverage company that manufactures confectionery, beverages, and food products. It is a subsidiary of Mondelēz International.",
    stats: generateStats(58.65),
    chartData: generateChartData(58.65),
  },
  AIICO: {
    symbol: "AIICO",
    about:
      "AIICO Insurance Plc is one of Nigeria's leading insurance companies. It offers life, health, and general insurance products and services.",
    stats: generateStats(1.81),
    chartData: generateChartData(1.81),
  },
  DUNLOP: {
    symbol: "DUNLOP",
    about:
      "Dunlop Nigeria Plc, formerly DN Tyre & Rubber Plc, manufactures and sells tyres and tubes for various vehicles in Nigeria.",
    stats: generateStats(0.2),
    chartData: generateChartData(0.2),
  },
  BERGER: {
    symbol: "BERGER",
    about:
      "Berger Paints Nigeria Plc is a leading paint manufacturing company in Nigeria. It produces decorative and industrial paints.",
    stats: generateStats(31.4),
    chartData: generateChartData(31.4),
  },
  ARADEL: {
    symbol: "ARADEL",
    about:
      "Aradel Holdings Plc is an independent Nigerian oil and gas company engaged in exploration, development, and production of crude oil.",
    stats: generateStats(530.0),
    chartData: generateChartData(530.0),
  },
  ACCESSCORP: {
    symbol: "ACCESSCORP",
    about:
      "Access Holdings Plc is a diversified financial services holding company in Nigeria. It owns Access Bank and other financial subsidiaries.",
    stats: generateStats(22.1),
    chartData: generateChartData(22.1),
  },
  ABCTRANS: {
    symbol: "ABCTRANS",
    about:
      "Associated Bus Company Plc operates public transportation services in Lagos, Nigeria. It provides bus transit services across the metropolis.",
    stats: generateStats(3.91),
    chartData: generateChartData(3.91),
  },
  ACADEMY: {
    symbol: "ACADEMY",
    about:
      "Academy Press Plc is a printing and publishing company in Nigeria. It provides commercial printing, publishing, and educational materials.",
    stats: generateStats(8.19),
    chartData: generateChartData(8.19),
  },
  MAYBAKER: {
    symbol: "MAYBAKER",
    about:
      "May & Baker Nigeria Plc is a pharmaceutical company that manufactures and markets pharmaceutical, healthcare, and food products.",
    stats: generateStats(16.9),
    chartData: generateChartData(16.9),
  },
  AFRINSURE: {
    symbol: "AFRINSURE",
    about:
      "African Alliance Insurance Plc provides life and non-life insurance products and services in Nigeria.",
    stats: generateStats(0.2),
    chartData: generateChartData(0.2),
  },
  AFRIPRUD: {
    symbol: "AFRIPRUD",
    about:
      "Africa Prudential Plc is a technology-driven company offering share registration and investor services in Nigeria.",
    stats: generateStats(16.25),
    chartData: generateChartData(16.25),
  },
  AIRTELAFRI: {
    symbol: "AIRTELAFRI",
    about:
      "Airtel Africa Plc is a leading telecommunications company operating across Africa. It provides mobile voice, data, and mobile money services.",
    stats: generateStats(2310.5),
    chartData: generateChartData(2310.5),
  },
  ALEX: {
    symbol: "ALEX",
    about:
      "Aluminium Extrusion Industries Plc manufactures aluminium products including extrusions, sheets, and coils in Nigeria.",
    stats: generateStats(7.15),
    chartData: generateChartData(7.15),
  },
  FCMB: {
    symbol: "FCMB",
    about:
      "FCMB Group Plc is a financial services holding company in Nigeria. It provides banking, investment management, and trustee services.",
    stats: generateStats(9.2),
    chartData: generateChartData(9.2),
  },
  AUSTINLAZ: {
    symbol: "AUSTINLAZ",
    about:
      "Austin Laz & Company Plc is involved in construction and civil engineering works in Nigeria.",
    stats: generateStats(2.45),
    chartData: generateChartData(2.45),
  },
  CAP: {
    symbol: "CAP",
    about:
      "Chemical and Allied Products Plc manufactures and markets paints, coatings, and specialty products in Nigeria. It is affiliated with Akzo Nobel.",
    stats: generateStats(55.75),
    chartData: generateChartData(55.75),
  },
  CAVERTON: {
    symbol: "CAVERTON",
    about:
      "Caverton Offshore Support Group Plc provides marine and aviation logistics services to the oil and gas industry in Nigeria.",
    stats: generateStats(7.1),
    chartData: generateChartData(7.1),
  },
  CHAMPION: {
    symbol: "CHAMPION",
    about:
      "Champion Breweries Plc manufactures and markets beer and other beverages in Nigeria. It is a subsidiary of Heineken.",
    stats: generateStats(14.55),
    chartData: generateChartData(14.55),
  },
  CONHALLPLC: {
    symbol: "CONHALLPLC",
    about:
      "Consolidated Hallmark Insurance Plc provides general and life insurance services in Nigeria.",
    stats: generateStats(3.0),
    chartData: generateChartData(3.0),
  },
  PRESTIGE: {
    symbol: "PRESTIGE",
    about:
      "Prestige Assurance Plc offers general insurance products including fire, motor, marine, and liability insurance in Nigeria.",
    stats: generateStats(1.3),
    chartData: generateChartData(1.3),
  },
  CWG: {
    symbol: "CWG",
    about:
      "CWG Plc is an information and communications technology company in Nigeria. It provides IT infrastructure, software solutions, and managed services.",
    stats: generateStats(16.7),
    chartData: generateChartData(16.7),
  },
  ELLAHLAKES: {
    symbol: "ELLAHLAKES",
    about:
      "Ellah Lakes Plc is an agricultural company engaged in oil palm cultivation and processing in Nigeria.",
    stats: generateStats(10.4),
    chartData: generateChartData(10.4),
  },
  ETI: {
    symbol: "ETI",
    about:
      "Ecobank Transnational Incorporated is a pan-African banking conglomerate with presence in 33 African countries.",
    stats: generateStats(31.0),
    chartData: generateChartData(31.0),
  },
  EUNISELL: {
    symbol: "EUNISELL",
    about:
      "Eunisell Interlinked Plc distributes specialty chemicals and fluids for the oil and gas, marine, and industrial sectors.",
    stats: generateStats(13.5),
    chartData: generateChartData(13.5),
  },
  TOTAL: {
    symbol: "TOTAL",
    about:
      "TotalEnergies Marketing Nigeria Plc markets and distributes petroleum products and lubricants in Nigeria.",
    stats: generateStats(705.0),
    chartData: generateChartData(705.0),
  },
  NEIMETH: {
    symbol: "NEIMETH",
    about:
      "Neimeth International Pharmaceuticals Plc manufactures and markets pharmaceutical products in Nigeria.",
    stats: generateStats(9.0),
    chartData: generateChartData(9.0),
  },
  NESTLE: {
    symbol: "NESTLE",
    about:
      "Nestlé Nigeria Plc manufactures and markets food products including Maggi, Milo, Nescafé, and Golden Morn. It is a subsidiary of Nestlé S.A.",
    stats: generateStats(1500.0),
    chartData: generateChartData(1500.0),
  },
  OKOMUOIL: {
    symbol: "OKOMUOIL",
    about:
      "Okomu Oil Palm Company Plc cultivates oil palm and rubber plantations and processes palm oil and rubber in Nigeria.",
    stats: generateStats(800.0),
    chartData: generateChartData(800.0),
  },
  STERLINGNG: {
    symbol: "STERLINGNG",
    about:
      "Sterling Financial Holdings Company Plc is a financial services holding company in Nigeria.",
    stats: generateStats(5.8),
    chartData: generateChartData(5.8),
  },
  NSLTECH: {
    symbol: "NSLTECH",
    about:
      "Secure Electronic Technology Plc provides secure printing and technology solutions in Nigeria.",
    stats: generateStats(0.93),
    chartData: generateChartData(0.93),
  },
  THOMASWY: {
    symbol: "THOMASWY",
    about:
      "Thomas Wyatt Nigeria Plc is involved in real estate development and property management in Nigeria.",
    stats: generateStats(3.27),
    chartData: generateChartData(3.27),
  },
  TRANSEXPR: {
    symbol: "TRANSEXPR",
    about:
      "Trans-Nationwide Express Plc provides courier and logistics services across Nigeria.",
    stats: generateStats(2.15),
    chartData: generateChartData(2.15),
  },
  UBA: {
    symbol: "UBA",
    about:
      "United Bank for Africa Plc is a pan-African financial services group with presence in 20 African countries and offices in major financial centers globally.",
    stats: generateStats(39.6),
    chartData: generateChartData(39.6),
  },
  REGALINS: {
    symbol: "REGALINS",
    about:
      "Regency Alliance Insurance Plc offers general insurance products and services in Nigeria.",
    stats: generateStats(0.89),
    chartData: generateChartData(0.89),
  },
  UNITYBNK: {
    symbol: "UNITYBNK",
    about:
      "Unity Bank Plc is a commercial bank in Nigeria offering retail and corporate banking services.",
    stats: generateStats(1.51),
    chartData: generateChartData(1.51),
  },
  MTNN: {
    symbol: "MTNN",
    about:
      "MTN Nigeria Communications Plc is Nigeria's largest telecommunications company, providing mobile voice, data, and digital services.",
    stats: generateStats(390.0),
    chartData: generateChartData(390.0),
  },
  UPDCREIT: {
    symbol: "UPDCREIT",
    about:
      "UPDC Real Estate Investment Trust is a Nigerian REIT focused on income-generating real estate assets.",
    stats: generateStats(7.2),
    chartData: generateChartData(7.2),
  },
  WEMABANK: {
    symbol: "WEMABANK",
    about:
      "Wema Bank Plc is a commercial bank in Nigeria known for its digital banking platform, ALAT.",
    stats: generateStats(16.0),
    chartData: generateChartData(16.0),
  },
  TRIPPLEG: {
    symbol: "TRIPPLEG",
    about:
      "Tripple Gee & Company Plc is a printing and packaging company in Nigeria.",
    stats: generateStats(3.26),
    chartData: generateChartData(3.26),
  },
  STACO: {
    symbol: "STACO",
    about:
      "Staco Insurance Plc provides general insurance products and services in Nigeria.",
    stats: generateStats(0.48),
    chartData: generateChartData(0.48),
  },
  RTBRISCOE: {
    symbol: "RTBRISCOE",
    about:
      "R.T. Briscoe Nigeria Plc is involved in the sale and service of motor vehicles and equipment in Nigeria.",
    stats: generateStats(3.85),
    chartData: generateChartData(3.85),
  },
  ROYALEX: {
    symbol: "ROYALEX",
    about:
      "Royal Exchange Plc is a diversified financial services company offering insurance, asset management, and healthcare services.",
    stats: generateStats(1.36),
    chartData: generateChartData(1.36),
  },
  RONCHESS: {
    symbol: "RONCHESS",
    about:
      "Ronchess Global Resources Plc is involved in oil and gas exploration and production in Nigeria.",
    stats: generateStats(81.0),
    chartData: generateChartData(81.0),
  },
  PHARMDEKO: {
    symbol: "PHARMDEKO",
    about:
      "Pharma-Deko Plc manufactures and markets pharmaceutical products in Nigeria.",
    stats: generateStats(1.83),
    chartData: generateChartData(1.83),
  },
  OMATEK: {
    symbol: "OMATEK",
    about:
      "Omatek Ventures Plc assembles and distributes computers and IT equipment in Nigeria.",
    stats: generateStats(1.33),
    chartData: generateChartData(1.33),
  },
  NPFMCRFBK: {
    symbol: "NPFMCRFBK",
    about:
      "NPF Microfinance Bank Plc provides microfinance banking services primarily to police personnel and the general public.",
    stats: generateStats(12.38),
    chartData: generateChartData(12.38),
  },
  NIDF: {
    symbol: "NIDF",
    about:
      "Chapel Hill Denham Nigeria Infrastructure Debt Fund invests in infrastructure debt instruments in Nigeria.",
    stats: generateStats(116.0),
    chartData: generateChartData(116.0),
  },
  NGXGROUP: {
    symbol: "NGXGROUP",
    about:
      "Nigerian Exchange Group Plc operates the Nigerian Stock Exchange and provides related capital market services.",
    stats: generateStats(66.0),
    chartData: generateChartData(66.0),
  },
  MRS: {
    symbol: "MRS",
    about:
      "MRS Oil Nigeria Plc markets and distributes petroleum products in Nigeria.",
    stats: generateStats(155.9),
    chartData: generateChartData(155.9),
  },
  MECURE: {
    symbol: "MECURE",
    about:
      "Mecure Industries Plc manufactures and sells metal products in Nigeria.",
    stats: generateStats(13.0),
    chartData: generateChartData(13.0),
  },
  LIVESTOCK: {
    symbol: "LIVESTOCK",
    about:
      "Livestock Feeds Plc manufactures and markets animal feeds in Nigeria.",
    stats: generateStats(9.7),
    chartData: generateChartData(9.7),
  },
};

export function getStockDetails(symbol: string): StockDetailData | null {
  const upperSymbol = symbol.toUpperCase();
  return stockDetailsData[upperSymbol] || null;
}
