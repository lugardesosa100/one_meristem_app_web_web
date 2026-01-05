export type TradeStatus = "processing" | "success" | "declined";
export type TradeType = "buy" | "sell";

export interface TradeHistoryItem {
  id: string;
  symbol: string;
  stockName: string;
  logo: string;
  orderAmount: number;
  deliveryDate: Date;
  status: TradeStatus;
  type: TradeType;
}

const seededRandom = (seed: number): number => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

const stockInfo = [
  { symbol: "SEPLAT", name: "Seplat Energy Plc.", logo: "/images/seplat-logo.png" },
  { symbol: "VETBANK", name: "Vetiva Banking ETF", logo: "/images/vet-bank.png" },
  { symbol: "CADBURY", name: "Cadbury Nigeria Plc.", logo: "/images/cadbury-logo.jpg" },
  { symbol: "ARADEL", name: "Aradel Holdings Plc.", logo: "/images/aradel.png" },
  { symbol: "ACCESSCORP", name: "Access Holdings Plc.", logo: "/images/access-logo.png" },
  { symbol: "REGALINS", name: "Regency Assurance Plc.", logo: "/images/regalins.png" },
  { symbol: "ZENITHBANK", name: "Zenith Bank Plc.", logo: "/images/zenith-logo.png" },
  { symbol: "GTCO", name: "Guaranty Trust Holding..", logo: "/images/gtco-logo.jpg" },
  { symbol: "STANBIC", name: "Stanbic Holdings Plc.", logo: "/images/stanbic-logo.jpg" },
  { symbol: "UBA", name: "United Bank for Africa..", logo: "/images/uba-logo.svg" },
  { symbol: "DANGCEM", name: "Dangote Cement Plc.", logo: "/images/dangote-logo.png" },
  { symbol: "MTNN", name: "MTN Nigeria Comms Plc.", logo: "/images/mtn-logo.jpg" },
  { symbol: "NESTLE", name: "Nestle Nigeria Plc.", logo: "/images/nestle-logo.svg" },
  { symbol: "FCMB", name: "FCMB Group Plc.", logo: "/images/fcmb-bank-logo.jpg" },
  { symbol: "OANDO", name: "Oando Plc.", logo: "/images/oando-logo.jpg" },
];

const statuses: TradeStatus[] = ["processing", "success", "declined"];
const types: TradeType[] = ["buy", "sell"];

const generateTradeHistory = (): TradeHistoryItem[] => {
  const trades: TradeHistoryItem[] = [];
  let seed = 12345;

  for (let i = 0; i < 100; i++) {
    seed++;
    const stockIndex = Math.floor(seededRandom(seed) * stockInfo.length);
    const stock = stockInfo[stockIndex];

    seed++;
    const statusIndex = Math.floor(seededRandom(seed) * 10);
    const status: TradeStatus =
      statusIndex < 6 ? "success" : statusIndex < 8 ? "processing" : "declined";

    seed++;
    const typeIndex = Math.floor(seededRandom(seed) * 2);
    const type = types[typeIndex];

    seed++;
    const amount = Math.floor(seededRandom(seed) * 900000) + 100000;

    seed++;
    const daysAgo = Math.floor(seededRandom(seed) * 365);
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() - daysAgo);

    trades.push({
      id: `trade-${i + 1}`,
      symbol: stock.symbol,
      stockName: stock.name,
      logo: stock.logo,
      orderAmount: amount,
      deliveryDate,
      status,
      type,
    });
  }

  return trades.sort((a, b) => b.deliveryDate.getTime() - a.deliveryDate.getTime());
};

export const tradeHistoryData: TradeHistoryItem[] = generateTradeHistory();

export function getFilteredTrades(
  filter: "all" | "buy" | "sell" = "all",
  search: string = "",
  page: number = 1,
  pageSize: number = 10
): { trades: TradeHistoryItem[]; totalPages: number; totalCount: number } {
  let filtered = tradeHistoryData;

  if (filter !== "all") {
    filtered = filtered.filter((t) => t.type === filter);
  }

  if (search.trim()) {
    const query = search.toLowerCase();
    filtered = filtered.filter(
      (t) =>
        t.symbol.toLowerCase().includes(query) ||
        t.stockName.toLowerCase().includes(query)
    );
  }

  const totalCount = filtered.length;
  const totalPages = Math.ceil(totalCount / pageSize);
  const start = (page - 1) * pageSize;
  const trades = filtered.slice(start, start + pageSize);

  return { trades, totalPages, totalCount };
}

