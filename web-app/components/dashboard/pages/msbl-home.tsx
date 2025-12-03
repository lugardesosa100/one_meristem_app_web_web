"use client";

import { motion } from "motion/react";
import { useSubsidiary } from "@/components/providers/subsidiary-provider";
import { TrendingUp, Wallet, ArrowUpRight, ArrowDownRight } from "lucide-react";

const portfolioData = {
  totalValue: "₦12,500,000.00",
  change: "+2.5%",
  isPositive: true,
};

const quickStats = [
  {
    label: "Available Cash",
    value: "₦2,350,000.00",
    icon: Wallet,
  },
  {
    label: "Today's Gain/Loss",
    value: "+₦125,000.00",
    change: "+1.2%",
    isPositive: true,
    icon: TrendingUp,
  },
];

export function MSBLHomeContent() {
  const { subsidiary } = useSubsidiary();

  return (
    <div className="space-y-6">
      <motion.div
        className="rounded-2xl bg-gradient-to-r from-[var(--subsidiary-primary)] to-[var(--subsidiary-primary-dark)] p-6 text-white shadow-lg lg:p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="text-sm font-medium opacity-90">Total Portfolio Value</p>
        <h2 className="mt-2 text-3xl font-bold lg:text-4xl">
          {portfolioData.totalValue}
        </h2>
        <div className="mt-2 flex items-center gap-2">
          {portfolioData.isPositive ? (
            <ArrowUpRight className="size-4" />
          ) : (
            <ArrowDownRight className="size-4" />
          )}
          <span className="text-sm font-medium">{portfolioData.change}</span>
          <span className="text-sm opacity-75">today</span>
        </div>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2">
        {quickStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              className="rounded-xl bg-white p-5 shadow-sm dark:bg-meristem-grey-900"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 * (index + 1) }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-meristem-grey-500 dark:text-meristem-grey-400">
                    {stat.label}
                  </p>
                  <h3 className="mt-1 text-xl font-semibold text-meristem-grey-800 dark:text-white">
                    {stat.value}
                  </h3>
                  {stat.change && (
                    <p
                      className={`mt-1 text-sm font-medium ${stat.isPositive ? "text-msbl-green" : "text-error"}`}
                    >
                      {stat.change}
                    </p>
                  )}
                </div>
                <div
                  className="rounded-lg p-2"
                  style={{ backgroundColor: "var(--subsidiary-accent)" }}
                >
                  <Icon
                    className="size-5"
                    style={{ color: "var(--subsidiary-primary)" }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <motion.div
        className="rounded-xl bg-white p-6 shadow-sm dark:bg-meristem-grey-900"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <h3 className="font-semibold text-meristem-grey-800 dark:text-white">
          Quick Actions
        </h3>
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {["Buy Stocks", "Sell Stocks", "Transfer", "Market Watch"].map(
            (action, idx) => (
              <button
                key={action}
                className="rounded-lg border border-meristem-grey-200 px-4 py-3 text-sm font-medium text-meristem-grey-700 transition-all hover:border-[var(--subsidiary-primary)] hover:text-[var(--subsidiary-primary)] dark:border-meristem-grey-700 dark:text-meristem-grey-300 dark:hover:border-[var(--subsidiary-primary)]"
              >
                {action}
              </button>
            )
          )}
        </div>
      </motion.div>

      <motion.div
        className="rounded-xl bg-white p-6 shadow-sm dark:bg-meristem-grey-900"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <h3 className="font-semibold text-meristem-grey-800 dark:text-white">
          Top Movers
        </h3>
        <div className="mt-4 space-y-3">
          {[
            { symbol: "DANGCEM", price: "₦295.50", change: "+3.2%", positive: true },
            { symbol: "GTCO", price: "₦28.40", change: "+2.8%", positive: true },
            { symbol: "ZENITH", price: "₦32.15", change: "-1.5%", positive: false },
          ].map((stock) => (
            <div
              key={stock.symbol}
              className="flex items-center justify-between rounded-lg border border-meristem-grey-100 p-3 dark:border-meristem-grey-800"
            >
              <div>
                <p className="font-medium text-meristem-grey-800 dark:text-white">
                  {stock.symbol}
                </p>
                <p className="text-sm text-meristem-grey-500 dark:text-meristem-grey-400">
                  {stock.price}
                </p>
              </div>
              <span
                className={`text-sm font-medium ${stock.positive ? "text-msbl-green" : "text-error"}`}
              >
                {stock.change}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

