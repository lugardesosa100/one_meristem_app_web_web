"use client";

import { motion } from "motion/react";
import { useSubsidiary } from "@/components/providers/subsidiary-provider";
import { PiggyBank, TrendingUp, Target, Calendar, Clock } from "lucide-react";
import { WealthPortfolioCard } from "@/components/dashboard/wealth/wealth-portfolio-card";
import { ActionCard } from "@/components/dashboard/wealth/action-card";
import { RatesCard } from "@/components/dashboard/wealth/rates-card";

const portfolioData = {
  balance: "4,477,530.60",
  profit: 40304.08,
  profitPercentage: 4.82,
};

const actionItems = [
  { label: "Investment Options", icon: null },
  { label: "Fund History", icon: null },
  { label: "Auto Investment", icon: null },
];

const todaysRates = [
  {
    name: "Equity Market Fund",
    tenor: "30 Days",
    rate: "15.03%",
    riskLevel: "Medium" as const,
  },
  {
    name: "Money Market Fund",
    tenor: "90 Days",
    rate: "12.5%",
    riskLevel: "Low" as const,
  },
  {
    name: "Bond Fund",
    tenor: "180 Days",
    rate: "14.8%",
    riskLevel: "High" as const,
  },
];

const fundsOverview = [
  {
    name: "Meristem Money Market Fund",
    value: "₦15,000,000.00",
    return: "+8.5%",
    icon: PiggyBank,
  },
  {
    name: "Meristem Equity Market Fund",
    value: "₦20,000,000.00",
    return: "+12.3%",
    icon: TrendingUp,
  },
  {
    name: "Meristem Value Fund",
    value: "₦10,000,000.00",
    return: "+5.2%",
    icon: Target,
  },
];

export function MWMLHomeContent() {
  const { subsidiary } = useSubsidiary();

  const handleViewBreakdown = () => {
    console.log("View portfolio breakdown");
  };

  const handleAction = (action: string) => {
    console.log(`Action clicked: ${action}`);
  };

  const handleRateCardClick = (fund: string) => {
    console.log(`Rate card clicked: ${fund}`);
  };

  return (
    <div className="space-y-6">
      {/* Portfolio Balance Card */}
      <WealthPortfolioCard
        portfolioBalance={portfolioData.balance}
        profit={portfolioData.profit}
        profitPercentage={portfolioData.profitPercentage}
        currency="NGN"
        onViewBreakdown={handleViewBreakdown}
      />

      {/* Quick Action Cards */}
      <motion.div
        className="space-y-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        {actionItems.map((item, index) => (
          <ActionCard
            key={item.label}
            label={item.label}
            onClick={() => handleAction(item.label)}
            variant={index === 0 ? "primary" : "primary"}
          />
        ))}
      </motion.div>

      {/* Today's Rates Section */}
      <motion.div
        className="space-y-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="flex items-center justify-between px-1">
          <h3 className="font-semibold text-meristem-grey-800 dark:text-white">
            Today&apos;s Rates 📈
          </h3>
          <span className="text-xs text-meristem-grey-500 dark:text-meristem-grey-400">
            12/12/2025
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {todaysRates.map((rate, index) => (
            <RatesCard
              key={rate.name}
              fundName={rate.name}
              tenor={rate.tenor}
              rate={rate.rate}
              riskLevel={rate.riskLevel}
              onClick={() => handleRateCardClick(rate.name)}
            />
          ))}
        </div>
      </motion.div>

      {/* My Investments & Global Portfolio */}
      <motion.div
        className="grid grid-cols-2 gap-3 sm:gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <button className="rounded-lg bg-[#8B5FB8] px-4 py-3 font-medium text-white shadow-md transition-all hover:shadow-lg sm:px-6 sm:py-4">
          My Investments
        </button>
        <button className="rounded-lg border border-meristem-grey-200 px-4 py-3 font-medium text-meristem-grey-700 transition-all hover:border-meristem-grey-300 dark:border-meristem-grey-700 dark:text-meristem-grey-300 dark:hover:border-meristem-grey-600 sm:px-6 sm:py-4">
          Global Portfolio
        </button>
      </motion.div>

      {/* Your Funds Section */}
      <motion.div
        className="rounded-xl bg-white p-6 shadow-sm dark:bg-meristem-grey-900"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <h3 className="font-semibold text-meristem-grey-800 dark:text-white">
          Your Funds
        </h3>
        <div className="mt-4 space-y-4">
          {fundsOverview.map((fund, index) => {
            const Icon = fund.icon;
            return (
              <motion.div
                key={fund.name}
                className="flex items-center justify-between rounded-lg border border-meristem-grey-100 p-4 transition-all hover:border-[var(--subsidiary-primary)] dark:border-meristem-grey-800 dark:hover:border-[var(--subsidiary-primary)]"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.1 * (index + 1) }}
              >
                <div className="flex items-center gap-4">
                  <div
                    className="rounded-lg p-2.5"
                    style={{ backgroundColor: "var(--subsidiary-accent)" }}
                  >
                    <Icon
                      className="size-5"
                      style={{ color: "var(--subsidiary-primary)" }}
                    />
                  </div>
                  <div>
                    <p className="font-medium text-meristem-grey-800 dark:text-white">
                      {fund.name}
                    </p>
                    <p className="text-sm text-meristem-grey-500 dark:text-meristem-grey-400">
                      {fund.value}
                    </p>
                  </div>
                </div>
                <span
                  className="text-sm font-semibold"
                  style={{ color: "var(--subsidiary-primary)" }}
                >
                  {fund.return}
                </span>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Investment Assessment Banner */}
      <motion.div
        className="relative overflow-hidden rounded-lg bg-gradient-to-r from-teal-600 to-teal-500 p-6 text-white shadow-md sm:p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <div className="relative z-10 space-y-3 sm:space-y-4">
          <h3 className="text-base font-semibold sm:text-lg">
            Find Your Investment Style
          </h3>
          <p className="text-sm opacity-90 sm:text-base">
            Know your risk profile and unlock personalized fund options.
          </p>
          <button className="mt-3 flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 font-medium transition-all hover:bg-slate-800 sm:mt-4 sm:px-5 sm:py-2.5">
            <span>Take Assessment</span>
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </button>
        </div>
        <div className="absolute right -20 top -20 h-40 w-40 rounded-full bg-white/10" />
      </motion.div>

      {/* Recent Activities Section */}
      <motion.div
        className="rounded-xl bg-white p-6 shadow-sm dark:bg-meristem-grey-900"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-meristem-grey-800 dark:text-white">
            Recent Activities 📊
          </h3>
          <button className="text-xs font-medium text-meristem-green hover:text-meristem-green-100 dark:text-meristem-green-300">
            See More
          </button>
        </div>
        <div className="mt-4 space-y-3">
          {[
            {
              title: "Wallet Funded",
              date: "Apr 25, 2025 3:24 AM",
              amount: "₦2,500.24",
              status: "Successful",
              statusColor: "text-green-600 dark:text-green-400",
            },
            {
              title: "Wallet Withdrawal",
              date: "Apr 25, 2025 3:24 AM",
              amount: "₦2,500.24",
              status: "Pending",
              statusColor: "text-amber-600 dark:text-amber-400",
            },
            {
              title: "Wallet Withdrawal",
              date: "Apr 22, 2025 3:24 AM",
              amount: "₦2,500.24",
              status: "Failed",
              statusColor: "text-red-600 dark:text-red-400",
            },
          ].map((activity, index) => (
            <div
              key={index}
              className="flex items-center justify-between rounded-lg border border-meristem-grey-100 p-3 dark:border-meristem-grey-800"
            >
              <div className="flex-1">
                <p className="font-medium text-meristem-grey-800 dark:text-white">
                  {activity.title}
                </p>
                <p className="text-xs text-meristem-grey-500 dark:text-meristem-grey-400">
                  {activity.date}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-meristem-grey-900 dark:text-white">
                  {activity.amount}
                </p>
                <p className={`text-xs font-medium ${activity.statusColor}`}>
                  {activity.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

