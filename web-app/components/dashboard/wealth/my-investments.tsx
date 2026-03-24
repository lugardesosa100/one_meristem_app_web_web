"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useIsMobile } from "@/hooks/use-mobile";

interface Investment {
  id: string;
  fundName: string;
  status: "Ongoing" | "Matured" | "Pending";
  amount: string;
  currency: string;
  portfolioWeight: string;
}

interface MyInvestmentsProps {
  investments: Investment[];
  viewAllHref?: string;
  onViewAll?: () => void;
  className?: string;
}

function getStatusStyles(status: string) {
  switch (status) {
    case "Ongoing":
      return "bg-msbl-green-50 text-msbl-green-300";
    case "Matured":
      return "bg-secondary-purple-50 text-secondary-purple-500";
    case "Pending":
      return "bg-warning-50 text-warning";
    default:
      return "bg-meristem-grey-75 text-meristem-grey-500";
  }
}

export function MyInvestments({
  investments,
  viewAllHref = "#",
  onViewAll,
  className = "",
}: MyInvestmentsProps) {
  const isMobile = useIsMobile();
  const visibleInvestments = isMobile ? investments.slice(0, 1) : investments;
  return (
    <div className={`rounded-2xl bg-white p-5 shadow-sm dark:bg-dark-750 ${className}`}>
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-meristem-grey-800 dark:text-white">
          My Investments
        </h3>
        {onViewAll ? (
          <button
            onClick={onViewAll}
            className="text-xs font-medium text-[var(--subsidiary-primary)] hover:underline"
          >
            View All
          </button>
        ) : (
          <Link
            href={viewAllHref}
            className="text-xs font-medium text-[var(--subsidiary-primary)] hover:underline"
          >
            View All
          </Link>
        )}
      </div>

      {/* Investment Cards */}
      <div className="space-y-3">
        {visibleInvestments.map((investment, index) => (
          <motion.div
            key={investment.id}
            className="rounded-xl border border-meristem-grey-150 p-4 transition-colors hover:border-[var(--subsidiary-200)] dark:border-dark-300 dark:hover:border-dark-200"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          >
            {/* Fund Name & Status */}
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">
                {investment.fundName}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${getStatusStyles(
                  investment.status
                )}`}
              >
                {investment.status}
              </span>
            </div>

            {/* Amount */}
            <div className="mb-2 text-base font-bold text-meristem-grey-800 dark:text-white">
              {investment.currency} {investment.amount}
            </div>

            {/* Portfolio Weight */}
            <div className="flex items-center gap-1">
              <span className="text-xs text-meristem-grey-400 dark:text-dark-200">
                Portfolio Weight
              </span>
              <span className="text-xs font-semibold text-meristem-grey-700 dark:text-dark-100">
                {investment.portfolioWeight}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
