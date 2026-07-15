"use client";

import Image from "next/image";
import { cn, formatNumber } from "@/lib/utils";

export interface HoldingItem {
  symbol: string;
  name: string;
  logo?: string;
  units: number;
  currentValue: number;
  gainAmount: number;
  gainPercent: number;
  portfolioWeight: number;
}

function HoldingCard({
  symbol,
  logo,
  units,
  currentValue,
  gainAmount,
  gainPercent,
  portfolioWeight,
}: HoldingItem) {
  const isPositive = gainPercent >= 0;

  return (
    <div className="rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-500">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-dark-600">
            {logo ? (
              <Image src={logo} alt={symbol} width={32} height={32} className="size-full object-contain" />
            ) : (
              <span className="text-[10px] font-bold text-meristem-grey-600 dark:text-meristem-grey-300">
                {symbol.slice(0, 2)}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-meristem-grey-650 dark:text-white">{symbol}</p>
            <p className="mt-0.5 truncate text-xs text-meristem-grey-400 dark:text-dark-200">
              {units.toLocaleString()} units
            </p>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-sm font-semibold text-meristem-grey-650 dark:text-white">
            ₦{formatNumber(currentValue)}
          </p>
          <p
            className={cn(
              "mt-0.5 text-xs font-medium",
              isPositive ? "text-msbl-green-750 dark:text-msbl-green" : "text-error"
            )}
          >
            {isPositive ? "+" : "-"}₦{formatNumber(Math.abs(gainAmount))} ({isPositive ? "+" : ""}
            {gainPercent.toFixed(2)}%)
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between rounded-lg bg-meristem-grey-75 px-3 py-2 dark:bg-dark-600">
        <span className="text-xs text-meristem-grey-400 dark:text-dark-200">Portfolio Weight</span>
        <span className="text-xs font-medium text-meristem-grey-650 dark:text-white">
          {portfolioWeight.toFixed(2)}%
        </span>
      </div>
    </div>
  );
}

interface HoldingsSectionProps {
  items: HoldingItem[];
  onViewAll?: () => void;
}

export function HoldingsSection({ items, onViewAll }: HoldingsSectionProps) {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-normal text-meristem-grey-650 dark:text-white">My Holdings</h3>
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-sm font-medium text-meristem-grey-650 underline dark:text-msbl-green"
          >
            View All
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-meristem-grey-400 dark:text-dark-200">No holdings yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {items.map((item) => (
            <HoldingCard key={item.symbol} {...item} />
          ))}
        </div>
      )}
    </div>
  );
}
