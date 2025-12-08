"use client";

import { motion } from "motion/react";
import {
  PortfolioStocksScroll,
  PortfolioChart,
  ActionButtons,
  WatchlistCard,
  FeaturedStocksCard,
  MarketMoversCard,
  RecentNewsCard,
  PortfolioStock,
  PortfolioData,
  ChartDataPoint,
  WatchlistItem,
  Stock,
  MarketMover,
  NewsItem,
} from "@/components/dashboard/stock";

const portfolioStocks: PortfolioStock[] = [
  {
    symbol: "JAIZ",
    name: "Jaiz Bank Plc.",
    logo: "/images/jaiz-bank-logo.png",
    currentPrice: 45.09,
    change: 5.63,
    changePercent: 12.5,
    currentValue: 45.09,
    quantity: 100,
    sparklineData: [35, 38, 36, 40, 42, 38, 44, 45],
    backgroundColor: "#C7F6E6",
  },
  {
    symbol: "FCMB",
    name: "FCMB Group Plc",
    logo: "/images/fcmb-bank-logo.jpg",
    currentPrice: 560.75,
    change: -4.44,
    changePercent: -0.79,
    currentValue: 560.75,
    quantity: 50,
    sparklineData: [580, 575, 570, 565, 568, 562, 558, 561],
    backgroundColor: "#DAD0F5",
  },
  {
    symbol: "CAP",
    name: "CAP Plc.",
    logo: "/images/Cap-PLC-logo.png",
    currentPrice: 106.95,
    change: 17.63,
    changePercent: 16.5,
    currentValue: 106.95,
    quantity: 200,
    sparklineData: [85, 88, 92, 95, 98, 102, 104, 107],
    backgroundColor: "#FFE5A5",
  },
  {
    symbol: "NESTLE",
    name: "Nestle Nigeria Plc.",
    logo: "/images/nestle-logo.svg",
    currentPrice: 32.9,
    change: 17.63,
    changePercent: 53.6,
    currentValue: 32.9,
    quantity: 150,
    sparklineData: [20, 22, 24, 26, 28, 30, 31, 33],
    backgroundColor: "#D0F8B7",
  },
  {
    symbol: "DANGOTE",
    name: "Dangote Cement",
    logo: "/images/dangote-logo.png",
    currentPrice: 425.0,
    change: 12.5,
    changePercent: 2.94,
    currentValue: 425.0,
    quantity: 75,
    sparklineData: [400, 405, 410, 415, 418, 420, 422, 425],
    backgroundColor: "#95B7F7",
  },
];

const portfolioData: PortfolioData = {
  totalBalance: 4477530.6,
  profit: 40304.08,
  profitPercent: 4.92,
  avgMonthlyGrowth: 2.84,
  avgMonthlyGrowthAmount: 202,
  bestProfitStock: {
    symbol: "OANDO",
    name: "Oando Plc.",
    logo: "/images/stocks/oando.png",
  },
};

const chartData: ChartDataPoint[] = [
  { date: "Mon, 15", value: 15000 },
  { date: "Tue, 16", value: 18000 },
  { date: "Wed, 17", value: 22000 },
  { date: "Thu, 18", value: 25000 },
  { date: "Fri, 19", value: 28000 },
  { date: "Sat, 20", value: 32000 },
];

const watchlistItems: WatchlistItem[] = [
  {
    symbol: "FCMB",
    name: "FCMB Group Plc.",
    logo: "/images/stocks/fcmb.png",
    price: 85.95,
    changePercent: 8.15,
  },
  {
    symbol: "NESTLE",
    name: "Nestle Nigeria Plc.",
    logo: "/images/stocks/nestle.png",
    price: 182.65,
    changePercent: -32.09,
  },
  {
    symbol: "CAP",
    name: "CAP Plc.",
    logo: "/images/stocks/cap.png",
    price: 350.49,
    changePercent: 8.15,
  },
];

const featuredStocks: Stock[] = [
  {
    symbol: "MAYBAKER",
    name: "May & Baker Nigeria Plc.",
    logo: "/images/stocks/maybaker.png",
    currentPrice: 1500.0,
    change: -0.11,
    changePercent: 0.08,
    sparklineData: [1510, 1508, 1505, 1503, 1502, 1500, 1498, 1500],
  },
  {
    symbol: "VETBANK",
    name: "Vetiva Banking ETF",
    logo: "/images/stocks/vetbank.png",
    currentPrice: 13.2,
    change: 2.3,
    changePercent: 1.1,
    sparklineData: [11, 11.5, 12, 12.3, 12.5, 12.8, 13, 13.2],
  },
  {
    symbol: "DANGCEM",
    name: "Dangote Cement Plc.",
    logo: "/images/stocks/dangote.png",
    currentPrice: 425.0,
    change: 2.54,
    changePercent: 1.45,
    sparklineData: [415, 418, 420, 422, 423, 424, 424.5, 425],
  },
  {
    symbol: "GTCO",
    name: "Guaranty Trust Holding",
    logo: "/images/stocks/gtco.png",
    currentPrice: 85.95,
    change: 10.54,
    changePercent: 4.45,
    sparklineData: [72, 74, 76, 78, 80, 82, 84, 86],
  },
];

const marketGainers: MarketMover[] = [
  {
    symbol: "FCMB",
    name: "FCMB",
    logo: "/images/stocks/fcmb.png",
    price: 30.43,
    changePercent: 332.8,
  },
  {
    symbol: "AIICO",
    name: "AIICO",
    logo: "/images/stocks/aiico.png",
    price: 11.84,
    changePercent: 127.37,
  },
  {
    symbol: "TOTAL",
    name: "TOTAL",
    logo: "/images/stocks/total.png",
    price: 22.05,
    changePercent: 49.33,
  },
  {
    symbol: "GTCO",
    name: "GTCO",
    logo: "/images/stocks/gtco.png",
    price: 85.95,
    changePercent: 33.01,
  },
];

const marketLosers: MarketMover[] = [
  {
    symbol: "CUTIX",
    name: "CUTIX",
    logo: "/images/stocks/cutix.png",
    price: 3.89,
    changePercent: -41.44,
  },
  {
    symbol: "MTNN",
    name: "MTNN",
    logo: "/images/stocks/mtn.png",
    price: 390.0,
    changePercent: -12.63,
  },
  {
    symbol: "ALEX",
    name: "ALEX",
    logo: "/images/stocks/alex.png",
    price: 5.68,
    changePercent: -18.77,
  },
  {
    symbol: "MECURE",
    name: "MECURE",
    logo: "/images/stocks/mecure.png",
    price: 30.43,
    changePercent: -26.18,
  },
];

const recentNews: NewsItem[] = [
  {
    id: "1",
    title:
      "CBN Treasury Bills yield jumps to 17.74% amid strong investor demand.",
    date: "Apr 12, 2025",
    source: "BusinessDay",
    sourceUrl: "https://businessday.ng",
    image: "/images/news/treasury-bills.jpg",
  },
  {
    id: "2",
    title:
      "Nigerian Fund Managers Rebalance Portfolios Towards Safer Assets in Q2.",
    date: "Apr 10, 2025",
    source: "Proshare Nigeria",
    sourceUrl: "https://proshare.com",
    image: "/images/news/fund-managers.jpg",
  },
  {
    id: "3",
    title:
      "Mutual Funds Attract More Investors Seeking Stability in Volatile Market",
    date: "Apr 12, 2025",
    source: "The Guardian",
    sourceUrl: "https://guardian.ng",
    image: "/images/news/mutual-funds.jpg",
  },
];

export function MSBLHomeContent() {
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="mb-4 text-xl font-semibold text-meristem-grey-800 dark:text-white">
          My Portfolio
        </h1>
        <PortfolioStocksScroll stocks={portfolioStocks} />
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <PortfolioChart data={chartData} portfolioData={portfolioData} />
          </motion.div>

          <motion.div
            className="lg:hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
          >
            <ActionButtons
              onBuy={() => console.log("Buy clicked")}
              onSell={() => console.log("Sell clicked")}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <FeaturedStocksCard
              stocks={featuredStocks}
              onSeeMore={() => console.log("See more featured")}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
          >
            <MarketMoversCard gainers={marketGainers} losers={marketLosers} />
          </motion.div>

          <motion.div
            className="lg:hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <WatchlistCard
              items={watchlistItems}
              onAddNew={() => console.log("Add to watchlist")}
            />
          </motion.div>

          <motion.div
            className="lg:hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35 }}
          >
            <RecentNewsCard
              news={recentNews}
              onSeeMore={() => console.log("See more news")}
            />
          </motion.div>
        </div>

        <div className="hidden space-y-6 lg:block">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
          >
            <ActionButtons
              onBuy={() => console.log("Buy clicked")}
              onSell={() => console.log("Sell clicked")}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <WatchlistCard
              items={watchlistItems}
              onAddNew={() => console.log("Add to watchlist")}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
          >
            <RecentNewsCard
              news={recentNews}
              onSeeMore={() => console.log("See more news")}
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
