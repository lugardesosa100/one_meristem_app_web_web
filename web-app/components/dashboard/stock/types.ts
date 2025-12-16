export interface Stock {
  symbol: string;
  name: string;
  logo?: string;
  currentPrice: number;
  change: number;
  changePercent: number;
  sparklineData?: number[];
}

export interface PortfolioStock extends Stock {
  quantity: number;
  currentValue: number;
  backgroundColor?: string;
}

export interface WatchlistItem {
  symbol: string;
  name: string;
  logo?: string;
  price: number;
  changePercent: number;
}

export interface MarketMover {
  symbol: string;
  name: string;
  logo?: string;
  price: number;
  changePercent: number;
}

export interface NewsItem {
  id: string;
  title: string;
  date: string;
  source: string;
  sourceUrl?: string;
  image?: string;
}

export interface PortfolioData {
  totalBalance: number;
  profit: number;
  profitPercent: number;
  avgMonthlyGrowth: number;
  avgMonthlyGrowthAmount: number;
  bestProfitStock: {
    symbol: string;
    name: string;
    logo?: string;
  };
}

export type TimePeriod = "1D" | "1W" | "1M" | "6M" | "1Y" | "5Y" | "All";

export interface ChartDataPoint {
  date: string;
  value: number;
}

export type ChartDataByPeriod = Record<TimePeriod, ChartDataPoint[]>;
