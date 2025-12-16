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
  ChartDataByPeriod,
  WatchlistItem,
  Stock,
  MarketMover,
  NewsItem,
} from "@/components/dashboard/stock";

const portfolioStocks: PortfolioStock[] = [
  {
    symbol: "JAIZBANK",
    name: "Jaiz Bank Plc.",
    logo: "/images/jaiz-bank-logo.png",
    currentPrice: 45.09,
    change: 5.63,
    changePercent: 12.5,
    currentValue: 45.09,
    quantity: 100,
    sparklineData: [35, 37, 34, 38, 36, 41, 39, 42, 40, 44, 43, 45],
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
    sparklineData: [
      580, 120, 578, 582, 575, 577, 100, 570, 573, 565, 568, 563, 560, 15, 561,
    ],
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
    sparklineData: [85, 88, 12, 86, 91, 89, 94, 92, 98, 95, 102, 100, 107],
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
    sparklineData: [20, 22, 21, 24, 23, 26, 25, 28, 2, 27, 31, 30, 15, 33],
    backgroundColor: "#D0F8B7",
  },
  {
    symbol: "DANGCEM",
    name: "Dangote Cement",
    logo: "/images/dangote-logo.png",
    currentPrice: 425.0,
    change: 12.5,
    changePercent: 2.94,
    currentValue: 425.0,
    quantity: 75,
    sparklineData: [
      400, 408, 403, 412, 407, 0, 418, 414, 15, 420, 416, 423, 419, 425,
    ],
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
    logo: "/images/oando-logo.jpg",
  },
};

const chartDataByPeriod: ChartDataByPeriod = {
  "1D": [
    { date: "9:00", value: 1450000 },
    { date: "10:00", value: 2465000 },
    { date: "11:00", value: 4455000 },
    { date: "12:00", value: 3480000 },
    { date: "13:00", value: 1470000 },
    { date: "14:00", value: 3495000 },
    { date: "15:00", value: 448000 },
    { date: "16:00", value: 4477530 },
  ],
  "1W": [
    { date: "Mon", value: 2800000 },
    { date: "Tue", value: 3950000 },
    { date: "Wed", value: 2100000 },
    { date: "Thu", value: 4200000 },
    { date: "Fri", value: 3100000 },
    { date: "Sat", value: 4477530 },
  ],
  "1M": [
    { date: "Week 1", value: 2500000 },
    { date: "Week 2", value: 4100000 },
    { date: "Week 3", value: 1800000 },
    { date: "Week 4", value: 3600000 },
    { date: "Week 5", value: 4477530 },
  ],
  "6M": [
    { date: "Jan", value: 1200000 },
    { date: "Feb", value: 3500000 },
    { date: "Mar", value: 2100000 },
    { date: "Apr", value: 4200000 },
    { date: "May", value: 2800000 },
    { date: "Jun", value: 4477530 },
  ],
  "1Y": [
    { date: "Jul '24", value: 1800000 },
    { date: "Aug '24", value: 3200000 },
    { date: "Sep '24", value: 1500000 },
    { date: "Oct '24", value: 2900000 },
    { date: "Nov '24", value: 2100000 },
    { date: "Dec '24", value: 3800000 },
    { date: "Jan '25", value: 2400000 },
    { date: "Feb '25", value: 4100000 },
    { date: "Mar '25", value: 2800000 },
    { date: "Apr '25", value: 3500000 },
    { date: "May '25", value: 2200000 },
    { date: "Jun '25", value: 4477530 },
  ],
  "5Y": [
    { date: "2020", value: 800000 },
    { date: "2021", value: 2500000 },
    { date: "2022", value: 1200000 },
    { date: "2023", value: 3800000 },
    { date: "2024", value: 2100000 },
    { date: "2025", value: 4477530 },
  ],
  All: [
    { date: "2018", value: 500000 },
    { date: "2019", value: 1800000 },
    { date: "2020", value: 900000 },
    { date: "2021", value: 2800000 },
    { date: "2022", value: 1500000 },
    { date: "2023", value: 3600000 },
    { date: "2024", value: 2400000 },
    { date: "2025", value: 4477530 },
  ],
};

const watchlistItems: WatchlistItem[] = [
  {
    symbol: "FCMB",
    name: "FCMB Group Plc.",
    logo: "/images/fcmb-bank-logo.jpg",
    price: 85.95,
    changePercent: 8.15,
  },
  {
    symbol: "NESTLE",
    name: "Nestle Nigeria Plc.",
    logo: "/images/nestle-logo.svg",
    price: 182.65,
    changePercent: -32.09,
  },
  {
    symbol: "CAP",
    name: "CAP Plc.",
    logo: "/images/Cap-PLC-logo.png",
    price: 350.49,
    changePercent: 8.15,
  },
];

const featuredStocks: Stock[] = [
  {
    symbol: "MAYBAKER",
    name: "May & Baker Nigeria Plc.",
    logo: "/images/maybaker-logo.png",
    currentPrice: 1500.0,
    change: -0.11,
    changePercent: 0.08,
    sparklineData: [
      1510, 1515, 1508, 1512, 1505, 1509, 1502, 1506, 1498, 1503, 1496, 1500,
    ],
  },
  {
    symbol: "VETBANK",
    name: "Vetiva Banking ETF",
    logo: "/images/vet-bank.png",
    currentPrice: 13.2,
    change: 2.3,
    changePercent: 1.1,
    sparklineData: [
      11, 11.3, 11.1, 11.6, 11.4, 12, 11.8, 12.4, 12.1, 12.8, 12.5, 13.2,
    ],
  },
  {
    symbol: "DANGCEM",
    name: "Dangote Cement Plc.",
    logo: "/images/dangote-logo.png",
    currentPrice: 425.0,
    change: 2.54,
    changePercent: 1.45,
    sparklineData: [415, 418, 416, 421, 419, 423, 420, 424, 421, 426, 423, 425],
  },
  {
    symbol: "GTCO",
    name: "Guaranty Trust Holding",
    logo: "/images/gtco-logo.jpg",
    currentPrice: 85.95,
    change: 10.54,
    changePercent: 4.45,
    sparklineData: [72, 75, 73, 77, 75, 80, 78, 82, 79, 84, 82, 86],
  },
];

const marketGainers: MarketMover[] = [
  {
    symbol: "FCMB",
    name: "FCMB",
    logo: "/images/fcmb-bank-logo.jpg",
    price: 30.43,
    changePercent: 332.8,
  },
  {
    symbol: "AIICO",
    name: "AIICO",
    logo: "/images/aiico-logo.png",
    price: 11.84,
    changePercent: 127.37,
  },
  {
    symbol: "TOTAL",
    name: "TOTAL",
    logo: "/images/total-logo.jpg",
    price: 22.05,
    changePercent: 49.33,
  },
  {
    symbol: "GTCO",
    name: "GTCO",
    logo: "/images/gtco-logo.jpg",
    price: 85.95,
    changePercent: 33.01,
  },
];

const marketLosers: MarketMover[] = [
  {
    symbol: "CUTIX",
    name: "CUTIX",
    logo: "/images/cutix-logo.jpg",
    price: 3.89,
    changePercent: -41.44,
  },
  {
    symbol: "MTNN",
    name: "MTNN",
    logo: "/images/mtn-logo.jpg",
    price: 390.0,
    changePercent: -12.63,
  },
  {
    symbol: "ALEX",
    name: "ALEX",
    logo: "/images/alex-logo.png",
    price: 5.68,
    changePercent: -18.77,
  },
  {
    symbol: "MECURE",
    name: "MECURE",
    logo: "/images/mecure-logo.jpg",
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
    image: "/images/news-image-one.jpg",
  },
  {
    id: "2",
    title:
      "Nigerian Fund Managers Rebalance Portfolios Towards Safer Assets in Q2.",
    date: "Apr 10, 2025",
    source: "Proshare Nigeria",
    sourceUrl: "https://proshare.com",
    image: "/images/news-image-two.jpg",
  },
  {
    id: "3",
    title:
      "Mutual Funds Attract More Investors Seeking Stability in Volatile Market",
    date: "Apr 12, 2025",
    source: "The Guardian",
    sourceUrl: "https://guardian.ng",
    image: "/images/news-image-three.jpg",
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
        <h1 className="mb-4 text-xl font-medium text-meristem-grey-500 dark:text-meristem-purple-50">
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
            <PortfolioChart
              chartData={chartDataByPeriod}
              portfolioData={portfolioData}
            />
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
