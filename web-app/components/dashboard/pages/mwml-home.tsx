"use client";

import { motion } from "motion/react";
import { useSubsidiary } from "@/components/providers/subsidiary-provider";
import { PiggyBank, TrendingUp, Target, Calendar } from "lucide-react";

const investmentData = {
  totalInvestment: "₦45,000,000.00",
  returns: "+₦3,250,000.00",
  returnPercentage: "+7.8%",
};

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

  return (
    <div className="space-y-6">
      <motion.div
        className="rounded-2xl bg-gradient-to-r from-[var(--subsidiary-primary)] to-[var(--subsidiary-primary-dark)] p-6 text-white shadow-lg lg:p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="text-sm font-medium opacity-90">Total Investment Value</p>
        <h2 className="mt-2 text-3xl font-bold lg:text-4xl">
          {investmentData.totalInvestment}
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <div>
            <p className="text-xs opacity-75">Total Returns</p>
            <p className="text-lg font-semibold">{investmentData.returns}</p>
          </div>
          <div className="h-8 w-px bg-white/30" />
          <div>
            <p className="text-xs opacity-75">Return Rate</p>
            <p className="text-lg font-semibold">
              {investmentData.returnPercentage}
            </p>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="rounded-xl bg-white p-6 shadow-sm dark:bg-meristem-grey-900"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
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
          {["Subscribe", "Redeem", "Switch Funds", "View Statement"].map(
            (action) => (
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
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-meristem-grey-800 dark:text-white">
            Upcoming Distributions
          </h3>
          <Calendar
            className="size-5"
            style={{ color: "var(--subsidiary-primary)" }}
          />
        </div>
        <div className="mt-4 space-y-3">
          {[
            { fund: "Money Market Fund", date: "Dec 15, 2024", amount: "₦125,000" },
            { fund: "Equity Market Fund", date: "Dec 20, 2024", amount: "₦85,000" },
          ].map((dist) => (
            <div
              key={dist.fund}
              className="flex items-center justify-between rounded-lg border border-meristem-grey-100 p-3 dark:border-meristem-grey-800"
            >
              <div>
                <p className="font-medium text-meristem-grey-800 dark:text-white">
                  {dist.fund}
                </p>
                <p className="text-sm text-meristem-grey-500 dark:text-meristem-grey-400">
                  {dist.date}
                </p>
              </div>
              <span
                className="font-semibold"
                style={{ color: "var(--subsidiary-primary)" }}
              >
                {dist.amount}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

