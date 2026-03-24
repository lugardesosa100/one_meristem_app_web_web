"use client";

import { motion } from "motion/react";
import { Plus, History, RefreshCw, CirclePlus } from "lucide-react";
import { WealthPortfolioCard } from "@/components/dashboard/wealth/wealth-portfolio-card";
import { TodaysRatesSlider } from "@/components/dashboard/wealth/todays-rates-slider";
import { MyInvestments } from "@/components/dashboard/wealth/my-investments";
import { WealthActionButton } from "@/components/dashboard/wealth/wealth-action-button";
import { TransactionHistory } from "@/components/dashboard/wealth/transaction-history";
import type { WealthChartDataByPeriod } from "@/components/dashboard/wealth/wealth-portfolio-card";

const portfolioData = {
  balance: "200,000,983.24",
  profit: 4293.3,
  profitPercentage: 4.82,
  valueChange: "+₦4,293.30 today",
};

const chartData: WealthChartDataByPeriod = {
  "7D": [
    { date: "Apr 14", value: 5200 },
    { date: "Apr 15", value: 5800 },
    { date: "Apr 16", value: 7200 },
    { date: "Apr 17", value: 5500 },
    { date: "Apr 18", value: 4800 },
    { date: "Apr 19", value: 5600 },
    { date: "Apr 20", value: 3200 },
  ],
  "1M": [
    { date: "Week 1", value: 4200 },
    { date: "Week 2", value: 6100 },
    { date: "Week 3", value: 5300 },
    { date: "Week 4", value: 7800 },
  ],
  "3M": [
    { date: "Jan", value: 3800 },
    { date: "Feb", value: 5200 },
    { date: "Mar", value: 6800 },
  ],
  "6M": [
    { date: "Nov", value: 2100 },
    { date: "Dec", value: 3500 },
    { date: "Jan", value: 4200 },
    { date: "Feb", value: 5200 },
    { date: "Mar", value: 6100 },
    { date: "Apr", value: 5500 },
  ],
  "1Y": [
    { date: "May '24", value: 1800 },
    { date: "Jul '24", value: 3200 },
    { date: "Sep '24", value: 2500 },
    { date: "Nov '24", value: 4100 },
    { date: "Jan '25", value: 5800 },
    { date: "Mar '25", value: 5500 },
  ],
  All: [
    { date: "2021", value: 800 },
    { date: "2022", value: 2500 },
    { date: "2023", value: 3800 },
    { date: "2024", value: 4200 },
    { date: "2025", value: 5500 },
  ],
};

const todaysRates = [
  {
    id: "1",
    fundName: "Equity Market Fund",
    price: "120.07",
    currency: "₦",
    tenor: "30 Days",
    rate: "15.03%",
    riskLevel: "Medium" as const,
  },
  {
    id: "2",
    fundName: "Money Market Fund",
    price: "98.50",
    currency: "₦",
    tenor: "90 Days",
    rate: "12.50%",
    riskLevel: "Low" as const,
  },
  {
    id: "3",
    fundName: "Bond Fund",
    price: "145.20",
    currency: "₦",
    tenor: "180 Days",
    rate: "14.80%",
    riskLevel: "High" as const,
  },
];

const myInvestments = [
  {
    id: "1",
    fundName: "Money Market Fund",
    status: "Ongoing" as const,
    amount: "500,000.90",
    currency: "₦",
    portfolioWeight: "43.80%",
  },
  {
    id: "2",
    fundName: "Dollar Mutual Fund",
    status: "Ongoing" as const,
    amount: "9,500",
    currency: "$",
    portfolioWeight: "56.20%",
  },
];

const transactionHistory = [
  {
    id: "1",
    date: "August 26, 2025",
    time: "3:24 AM",
    description: "Q3, 2025 Dividend Reinvestment",
    amount: "2,000.90",
    currency: "₦",
    status: "Failed" as const,
    type: "credit" as const,
  },
  {
    id: "2",
    date: "July 10, 2025",
    time: "3:24 AM",
    description: "Sold 8,020 units @ 1.44",
    amount: "15,900.45",
    currency: "₦",
    status: "Successful" as const,
    type: "debit" as const,
  },
  {
    id: "3",
    date: "July 1, 2025",
    time: "3:24 AM",
    description: "Bought 3,000 units @ 2.90",
    amount: "20,200.89",
    currency: "₦",
    status: "Successful" as const,
    type: "credit" as const,
  },
  {
    id: "4",
    date: "June 30, 2025",
    time: "3:24 AM",
    description: "Q2, 2025 Dividend Reinvestment",
    amount: "280,549.01",
    currency: "₦",
    status: "Failed" as const,
    type: "credit" as const,
  },
  {
    id: "5",
    date: "June 12, 2025",
    time: "3:24 AM",
    description: "Q2, 2025 Dividend Reinvestment",
    amount: "280,549.01",
    currency: "₦",
    status: "Pending" as const,
    type: "credit" as const,
  },
];

export function MWMLHomeContent() {
  const handleInvest = () => {
    console.log("Invest clicked");
  };

  const handleAutoInvest = () => {
    console.log("Auto-invest clicked");
  };

  const handleFundHistory = () => {
    console.log("Fund history clicked");
  };

  const handleViewAllInvestments = () => {
    console.log("View all investments");
  };

  return (
    <div className="space-y-6">
      {/* Main Two-Column Layout */}
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Left Column - Portfolio + Chart + Actions */}
        <div className="flex-1 space-y-6">
          {/* Portfolio Balance Card */}
          <WealthPortfolioCard
            portfolioBalance={portfolioData.balance}
            profit={portfolioData.profit}
            profitPercentage={portfolioData.profitPercentage}
            currency="NGN"
            valueChange={portfolioData.valueChange}
            chartData={chartData}
          />

          {/* Action Buttons - Mobile: Invest full-width, then 2 side-by-side */}
          <motion.div
            className="space-y-3 lg:hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <WealthActionButton
              icon={<CirclePlus className="h-5 w-5" />}
              label="Invest"
              onClick={handleInvest}
              variant="primary"
              color="#15803D"
              className="w-full text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <WealthActionButton
                icon={<History className="h-5 w-5" />}
                label="Fund History"
                onClick={handleFundHistory}
                variant="secondary"
                color="#15803D"
                className="w-full text-white"
              />
              <WealthActionButton
                icon={<RefreshCw className="h-5 w-5" />}
                label="Auto-invest"
                onClick={handleAutoInvest}
                variant="secondary"
                color="#15803D"
                className="w-full text-white"
              />
            </div>
          </motion.div>

          {/* Action Buttons - Desktop: 3 side-by-side */}
          <motion.div
            className="hidden grid-cols-3 gap-3 lg:grid"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <WealthActionButton
              icon={<CirclePlus className="h-5 w-5" />}
              label="Invest"
              onClick={handleInvest}
              variant="primary"
              color="#15803D"
              className="w-full text-white"
            />
            <WealthActionButton
              icon={<RefreshCw className="h-5 w-5" />}
              label="Auto-invest"
              onClick={handleAutoInvest}
              variant="secondary"
              color="#15803D"
              className="w-full text-white"
            />
            <WealthActionButton
              icon={<History className="h-5 w-5" />}
              label="Fund History"
              onClick={handleFundHistory}
              variant="secondary"
              color="#15803D"
              className="w-full text-white"
            />
          </motion.div>

          {/* Transaction History - Desktop only inline, mobile below */}
          <motion.div
            className="hidden lg:block"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <TransactionHistory transactions={transactionHistory} />
          </motion.div>
        </div>

        {/* Right Column - Today's Rates + My Investments */}
        <div className="w-full space-y-6 lg:w-[340px] xl:w-[380px]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
          >
            <TodaysRatesSlider rates={todaysRates} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <MyInvestments
              investments={myInvestments}
              onViewAll={handleViewAllInvestments}
            />
          </motion.div>
        </div>
      </div>

      {/* Transaction History - Mobile */}
      <motion.div
        className="lg:hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
      >
        <TransactionHistory transactions={transactionHistory} />
      </motion.div>
    </div>
  );
}

