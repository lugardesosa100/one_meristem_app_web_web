"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Eye, EyeOff, Info } from "lucide-react";
import { formatNumber } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface StocksPortfolioCardProps {
  balance: number;
  asOfDate: string;
  todayPLPercent: number;
  costBasis: number;
  detailsHref?: string;
  currencySymbol?: string;
}

export function StocksPortfolioCard({
  balance,
  asOfDate,
  todayPLPercent,
  costBasis,
  detailsHref,
  currencySymbol = "₦",
}: StocksPortfolioCardProps) {
  const [showBalance, setShowBalance] = useState(true);
  const isPositive = todayPLPercent >= 0;

  return (
    <div className="rounded-2xl border border-meristem-grey-150 bg-white p-5 dark:border-dark-500 dark:bg-dark-700 lg:p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <p className="text-xs font-normal text-meristem-grey-400 dark:text-dark-200">Stocks Portfolio</p>
          <button
            type="button"
            onClick={() => setShowBalance((prev) => !prev)}
            className="text-meristem-grey-400 transition-colors hover:text-meristem-grey-600 dark:text-dark-200"
            aria-label={showBalance ? "Hide balance" : "Show balance"}
          >
            {showBalance ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
          </button>
        </div>
        {detailsHref && (
          <Link
            href={detailsHref}
            className="flex items-center border p-1 px-2 rounded-2xl gap-0.5 text-xs font-medium text-meristem-grey-500 transition-colors hover:text-meristem-grey-700 dark:text-dark-200 dark:hover:text-white"
          >
            View Details
            <ChevronRight className="size-3.5" />
          </Link>
        )}
      </div>

      <h2 className="mt-3 text-2xl font-medium tracking-tight text-meristem-grey-650 dark:text-white lg:text-4xl">
        {showBalance ? `${currencySymbol}${formatNumber(balance)}` : "••••••••••"}
      </h2>
      <p className="mt-1 text-xs font-light text-meristem-grey-400 dark:text-dark-200">
        As of {asOfDate}
      </p>

      <div className="mt-5 flex items-center justify-between pt-0 dark:border-dark-500">
        <div>
          <p className="text-xs text-meristem-grey-400 dark:text-dark-200">Today&apos;s P/L</p>
          <p
            className={cn(
              "mt-1 text-sm font-medium",
              isPositive ? "text-msbl-green-75 dark:text-msbl-green" : "text-error"
            )}
          >
            {isPositive ? "+" : ""}
            {todayPLPercent.toFixed(2)}%
          </p>
        </div>
        <div className="text-right">
          <div className="flex items-center justify-end gap-1 text-xs text-meristem-grey-400 dark:text-dark-200">
            Cost Basis
            <Info className="size-3" />
          </div>
          <p className="mt-1 text-sm font-medium text-meristem-grey-650 dark:text-white">
            {currencySymbol}{formatNumber(costBasis)}
          </p>
        </div>
      </div>
    </div>
  );
}
