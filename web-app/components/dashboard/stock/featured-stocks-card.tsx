"use client";

import { cn } from "@/lib/utils";
import { Stock } from "./types";
import { Area, AreaChart, ResponsiveContainer } from "recharts";

interface FeaturedStocksCardProps {
  stocks: Stock[];
  onSeeMore?: () => void;
  className?: string;
}

function FeaturedStockItem({ stock }: { stock: Stock }) {
  const isPositive = stock.change >= 0;
  const sparklineData =
    stock.sparklineData?.map((value, index) => ({ index, value })) || [];

  return (
    <div className="flex items-center justify-between rounded-xl border border-meristem-grey-100 p-3 transition-colors hover:bg-meristem-grey-50 dark:border-meristem-grey-800 dark:hover:bg-meristem-grey-800">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-full bg-meristem-grey-150 text-xs font-bold text-meristem-grey-600 dark:bg-meristem-grey-800 dark:text-meristem-grey-300">
          {stock.symbol.slice(0, 2)}
        </div>
        <div>
          <p className="font-semibold text-meristem-grey-800 dark:text-white">
            {stock.symbol}
          </p>
          <p className="max-w-[100px] truncate text-xs text-meristem-grey-400 dark:text-meristem-grey-500">
            {stock.name}
          </p>
        </div>
      </div>

      {sparklineData.length > 0 && (
        <div className="h-8 w-14">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparklineData}>
              <defs>
                <linearGradient
                  id={`featured-gradient-${stock.symbol}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={isPositive ? "#28b67a" : "#ff0000"}
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="100%"
                    stopColor={isPositive ? "#28b67a" : "#ff0000"}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="value"
                stroke={isPositive ? "#28b67a" : "#ff0000"}
                strokeWidth={1.5}
                fill={`url(#featured-gradient-${stock.symbol})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="text-right">
        <p className="font-semibold text-meristem-grey-800 dark:text-white">
          ₦
          {stock.currentPrice.toLocaleString("en-NG", {
            minimumFractionDigits: 2,
          })}
        </p>
        <p
          className={cn(
            "text-xs font-medium",
            isPositive ? "text-msbl-green" : "text-error"
          )}
        >
          {isPositive ? "+" : ""}₦{stock.change.toFixed(2)} (
          {Math.abs(stock.changePercent).toFixed(2)}%)
        </p>
      </div>
    </div>
  );
}

export function FeaturedStocksCard({
  stocks,
  onSeeMore,
  className,
}: FeaturedStocksCardProps) {
  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-meristem-grey-800 dark:text-white">
          Featured Stocks
        </h3>
        <button
          onClick={onSeeMore}
          className="text-sm font-medium text-meristem-grey-500 transition-colors hover:text-[var(--subsidiary-primary)] dark:text-meristem-grey-400"
        >
          See more
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {stocks.map((stock) => (
          <FeaturedStockItem key={stock.symbol} stock={stock} />
        ))}
      </div>
    </div>
  );
}
