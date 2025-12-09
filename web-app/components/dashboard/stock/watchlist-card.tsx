"use client";

import { cn } from "@/lib/utils";
import { WatchlistItem } from "./types";
import { Plus, TrendingUp, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WatchlistCardProps {
  items: WatchlistItem[];
  onAddNew?: () => void;
  className?: string;
}

export function WatchlistCard({
  items,
  onAddNew,
  className,
}: WatchlistCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-white p-5 shadow-sm dark:bg-meristem-grey-900",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-meristem-grey-800 dark:text-white">
          Watchlist
        </h3>
        <Button
          variant="outline"
          size="sm"
          onClick={onAddNew}
          className="h-8 gap-1 rounded-lg border-meristem-grey-200 text-xs dark:border-meristem-grey-700"
        >
          <Plus className="size-4" />
          Add New
        </Button>
      </div>

      <div className="mt-4 space-y-3">
        {items.map((item) => {
          const isPositive = item.changePercent >= 0;
          return (
            <div
              key={item.symbol}
              className="flex items-center justify-between rounded-xl border border-meristem-grey-100 p-3 transition-colors hover:bg-meristem-grey-50 dark:border-meristem-grey-800 dark:hover:bg-meristem-grey-800"
            >
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-meristem-grey-150 text-xs font-bold text-meristem-grey-600 dark:bg-meristem-grey-800 dark:text-meristem-grey-300">
                  {item.symbol.slice(0, 2)}
                </div>
                <div>
                  <p className="font-semibold text-meristem-grey-800 dark:text-white">
                    {item.symbol}
                  </p>
                  <p className="text-xs text-meristem-grey-400 dark:text-meristem-grey-500">
                    {item.name}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-meristem-grey-800 dark:text-white">
                  ₦
                  {item.price.toLocaleString("en-NG", {
                    minimumFractionDigits: 2,
                  })}
                </p>
                <div
                  className={cn(
                    "flex items-center justify-end gap-1 text-xs font-medium",
                    isPositive ? "text-msbl-green" : "text-error"
                  )}
                >
                  {isPositive ? (
                    <TrendingUp className="size-3" />
                  ) : (
                    <TrendingDown className="size-3" />
                  )}
                  {Math.abs(item.changePercent).toFixed(2)}%
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
