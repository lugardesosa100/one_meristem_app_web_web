"use client";

import { useMemo } from "react";
import { motion } from "motion/react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import type { MyInvestmentItem } from "@/lib/types/wealth";

export interface Investment {
  id: string;
  fundName: string;
  status: "Ongoing" | "Matured" | "Pending";
  amount: string;
  currency: string;
  portfolioWeight: string;
}

interface MyInvestmentsProps {
  investments: MyInvestmentItem[];
  isLoading?: boolean;
  viewAllHref?: string;
  onViewAll?: () => void;
  onInvestmentClick?: (placementId: string) => void;
  className?: string;
  title?: string;
  emptyMessage?: string;
  mobileLimit?: number;
  desktopLimit?: number;
}

function getStatusStyles(status: string) {
  switch (status) {
    case "Ongoing":
      return "bg-mwml-purple-50 text-meristem-grey-975";
    case "Matured":
      return "bg-secondary-purple-50 text-secondary-purple-500";
    case "Pending":
      return "bg-warning-50 text-warning";
    default:
      return "bg-meristem-grey-75 text-meristem-grey-500";
  }
}

function resolveStatus(status: string): "Ongoing" | "Matured" | "Pending" {
  const s = status.toLowerCase();
  if (s === "matured") return "Matured";
  if (s === "pending") return "Pending";
  return "Ongoing";
}

function formatAmount(amount: number): string {
  return (amount ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function mapCurrency(currencyId?: string): string {
  switch (currencyId?.toUpperCase()) {
    case "NGN": return "₦";
    case "USD": return "$";
    case "GBP": return "£";
    case "EUR": return "€";
    default: return "₦";
  }
}

function mapInvestments(items: MyInvestmentItem[]): Investment[] {
  const total = items.reduce((sum, i) => sum + (i.investmentAmount ?? i.amount ?? 0), 0);
  return items.map((item) => {
    const amt = item.investmentAmount ?? item.amount ?? 0;
    return {
      id: item.placementId,
      fundName: item.productDescription ?? item.name ?? "",
      status: resolveStatus(item.status),
      amount: formatAmount(amt),
      currency: mapCurrency(item.currencyId),
      portfolioWeight: total > 0
        ? `${((amt / total) * 100).toFixed(2)}%`
        : "0%",
    };
  });
}

export function MyInvestments({
  investments,
  isLoading,
  viewAllHref = "#",
  onViewAll,
  onInvestmentClick,
  className = "",
  title = "My Investments",
  emptyMessage = "No investments yet",
  mobileLimit = 1,
  desktopLimit = 2,
}: MyInvestmentsProps) {
  const isMobile = useIsMobile();
  const mapped = useMemo(() => mapInvestments(investments), [investments]);
  const visibleInvestments = isMobile
    ? mapped.slice(0, mobileLimit)
    : mapped.slice(0, desktopLimit);
  return (
    <div className={`${className}`}>
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-normal text-meristem-grey-800 dark:text-white">
          {title}
        </h3>
        {mapped.length > 2 && (onViewAll ? (
          <button
            onClick={onViewAll}
            className="text-xs font-normal underline text-[var(--subsidiary-general-green-400)] hover:underline"
          >
            View All
          </button>
        ) : (
          <Link
            href={viewAllHref}
            className="text-xs font-medium text-[var(--subsidiary-general-green-400)] hover:underline"
          >
            View All
          </Link>
        ))}
      </div>

      {isLoading ? (
        <div className="flex min-h-[80px] items-center justify-center">
          <Loader2 className="size-5 animate-spin text-meristem-grey-425" />
        </div>
      ) : mapped.length === 0 ? (
        <div className="flex min-h-[80px] items-center justify-center">
          <p className="text-sm text-meristem-grey-425 dark:text-dark-200">
            {emptyMessage}
          </p>
        </div>
      ) : (
      /* Investment Cards */
      <div className="space-y-2.5">
        {visibleInvestments.map((investment, index) => (
          <motion.div
            key={investment.id}
            className="overflow-hidden rounded-xl border border-meristem-grey-150 transition-colors hover:border-[var(--subsidiary-200)] dark:border-dark-300 dark:hover:border-dark-200 cursor-pointer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            onClick={() => onInvestmentClick?.(investment.id)}
          >
            {/* Top row: Fund Name, Status, Amount */}
            <div className="flex items-center justify-between gap-2 px-3.5 pt-3 pb-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="truncate text-sm font-light text-meristem-grey-700 dark:text-white">
                  {investment.fundName}
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-light ${getStatusStyles(
                    investment.status
                  )}`}
                >
                  {investment.status}
                </span>
              </div>
              <span className="shrink-0 text-sm font-normal text-meristem-grey-975 dark:text-white">
                {investment.currency} {investment.amount}
              </span>
            </div>

            {/* Bottom row: Portfolio Weight with neutral bg */}
            <div className="flex items-center justify-between m-1.5 gap-1.5 rounded-lg bg-neutral-100 px-3.5 py-2 dark:bg-dark-500">
              <span className="text-xs text-meristem-grey-425 dark:text-dark-200">
                Portfolio Weight
              </span>
              <span className="text-xs font-normal text-meristem-grey-425 dark:text-dark-100">
                {investment.portfolioWeight}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
      )}
    </div>
  );
}
