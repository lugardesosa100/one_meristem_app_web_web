"use client";

import { Info } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn, formatNumber } from "@/lib/utils";

interface PortfolioBalanceCardProps {
  label: string;
  balance: number;
  asOfDate: string;
  todayPLPercent: number;
  costBasis: number;
}

export function PortfolioBalanceCard({
  label,
  balance,
  asOfDate,
  todayPLPercent,
  costBasis,
}: PortfolioBalanceCardProps) {
  const isPositive = todayPLPercent >= 0;

  return (
    <div className="overflow-hidden rounded-2xl border border-meristem-grey-150 dark:border-dark-500">
      <div className="flex items-center justify-between bg-meristem-grey-50 px-5 py-3 dark:bg-dark-600">
        <span className="text-sm text-meristem-grey-500 dark:text-meristem-grey-200">{label}</span>
        <span className="text-xs text-meristem-grey-400 dark:text-dark-200">As of {asOfDate}</span>
      </div>

      <div className="p-5">
        <p className="text-2xl font-semibold text-meristem-grey-800 dark:text-white">
          ₦{formatNumber(balance)}
        </p>

        <div className="mt-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-meristem-grey-400 dark:text-dark-200">Today&apos;s P/L</span>
            <p
              className={cn(
                "mt-0.5 text-sm font-medium",
                isPositive ? "text-msbl-green-750 dark:text-msbl-green" : "text-error"
              )}
            >
              {isPositive ? "+" : ""}
              {todayPLPercent.toFixed(2)}%
            </p>
          </div>

          <div className="text-right">
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex cursor-help items-center gap-1 text-xs text-meristem-grey-400 dark:text-dark-200">
                  Cost Basis <Info className="size-3" />
                </span>
              </TooltipTrigger>
              <TooltipContent>Total amount invested, excluding gains or losses.</TooltipContent>
            </Tooltip>
            <p className="mt-0.5 text-sm font-medium text-meristem-grey-800 dark:text-white">
              ₦{formatNumber(costBasis)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
