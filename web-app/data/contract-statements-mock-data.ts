import { stocksData } from "./stocks-mock-data";

const seededRandom = (seed: number): number => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

export interface ContractRecord {
  id: string;
  symbol: string;
  stockName: string;
  logo: string;
  quantity: number;
  price: number;
  date: string;
}

export interface CashTransaction {
  id: string;
  type: "Trade Contract" | "Receipt";
  narration: string;
  debit: number | null;
  credit: number | null;
  balance: number;
  date: string;
  transactionDate: string;
  valueDate: string;
}

const CONTRACT_SYMBOLS = ["GTCO", "ARADEL", "FCMB", "ZENITHBANK", "ACCESSCORP", "SEPLAT"];
const CONTRACT_DATES = [
  "10-12-2025",
  "08-12-2025",
  "05-12-2025",
  "02-12-2025",
  "28-11-2025",
  "24-11-2025",
];

function generateContracts(seedOffset: number): ContractRecord[] {
  return CONTRACT_SYMBOLS.map((symbol, index) => {
    const stock = stocksData.find((s) => s.symbol === symbol);
    const basePrice = stock?.price ?? 70.23;
    let seed = Math.round(basePrice * 3221) + seedOffset + index;
    const nextRand = () => {
      seed++;
      return seededRandom(seed);
    };
    const quantity = Math.floor(nextRand() * 20 + 5) * 1000;
    return {
      id: `${symbol}-CN-${seedOffset}-${index + 1}`,
      symbol,
      stockName: stock?.fullName ?? symbol,
      logo: stock?.logo ?? "/images/default-avatar.png",
      quantity,
      price: +basePrice.toFixed(2),
      date: CONTRACT_DATES[index % CONTRACT_DATES.length],
    };
  });
}

export function generatePurchaseContracts(): ContractRecord[] {
  return generateContracts(1000);
}

export function generateSellContracts(): ContractRecord[] {
  return generateContracts(2000);
}

export function generateCashTransactions(): CashTransaction[] {
  let seed = 8842;
  const nextRand = () => {
    seed++;
    return seededRandom(seed);
  };

  let balance = 5_000_528.53;

  return CONTRACT_SYMBOLS.map((symbol, index) => {
    const isReceipt = index % 3 === 2;
    const amount = +(30_000 + nextRand() * 30_000).toFixed(2);
    if (!isReceipt) balance -= amount;
    const units = (2 + index) * 1000;

    return {
      id: `CASH-${index + 1}`,
      type: (isReceipt ? "Receipt" : "Trade Contract") as CashTransaction["type"],
      narration: `AZEEZ JAMIU/131286726 - SELL TRADE FOR ${units.toLocaleString()} UNITS OF ${symbol}`,
      debit: isReceipt ? null : amount,
      credit: isReceipt ? amount : null,
      balance: +balance.toFixed(2),
      date: CONTRACT_DATES[index % CONTRACT_DATES.length],
      transactionDate: "04-05-2026",
      valueDate: "04-05-2026",
    };
  });
}
