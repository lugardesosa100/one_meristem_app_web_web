import { stocksData } from "./stocks-mock-data";

export type StockOrderStatus = "executed" | "pending" | "cancelled" | "expired";

export interface StockOrder {
  id: string;
  action: "Buy" | "Sell";
  status: StockOrderStatus;
  date: string;
  price: number;
  quantity: number;
  marketStatus: string;
}

export interface PortfolioOrder extends StockOrder {
  symbol: string;
  stockName: string;
  logo: string;
}

const seededRandom = (seed: number): number => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

const STATUS_CYCLE: StockOrderStatus[] = ["executed", "pending", "cancelled", "expired", "executed", "pending"];
const ACTION_CYCLE: ("Buy" | "Sell")[] = ["Buy", "Sell", "Buy", "Sell", "Sell", "Buy"];

export function generateStockOrders(symbol: string, basePrice: number): StockOrder[] {
  let seed = Math.round(basePrice * 4177) + symbol.length;
  const nextRand = () => {
    seed++;
    return seededRandom(seed);
  };

  return STATUS_CYCLE.map((status, index) => {
    const quantity = Math.floor(nextRand() * 900 + 100) * 10;
    return {
      id: `${symbol}-ORD-${index + 1}`,
      action: ACTION_CYCLE[index],
      status,
      date: "01 Jan. 2026",
      price: +(basePrice * quantity).toFixed(2),
      quantity,
      marketStatus: "Filled",
    };
  });
}

const PORTFOLIO_ORDER_SYMBOLS = ["GTCO", "ACCESSCORP", "FCMB", "ARADEL", "ZENITHBANK", "SEPLAT"];

export function generateAllOrders(): PortfolioOrder[] {
  return PORTFOLIO_ORDER_SYMBOLS.map((symbol, index) => {
    const stock = stocksData.find((s) => s.symbol === symbol);
    const basePrice = stock?.price ?? 100;
    const [order] = generateStockOrders(symbol, basePrice).slice(index % 4, index % 4 + 1);
    return {
      ...order,
      id: `PORTFOLIO-${symbol}`,
      symbol,
      stockName: stock?.fullName ?? symbol,
      logo: stock?.logo ?? "/images/default-avatar.png",
    };
  });
}
