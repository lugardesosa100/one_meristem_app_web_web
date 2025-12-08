"use client";

import { cn } from "@/lib/utils";
import { PortfolioStock } from "./types";
import { Area, AreaChart, ResponsiveContainer } from "recharts";

interface StockCardProps {
  stock: PortfolioStock;
  className?: string;
}

function StockLogo({ symbol, logo }: { symbol: string; logo?: string }) {
  if (!logo) {
    return (
      <div className="flex size-8 items-center justify-center rounded-full bg-meristem-grey-150 text-xs font-semibold text-meristem-grey-600 dark:bg-meristem-grey-800 dark:text-meristem-grey-300">
        {symbol.slice(0, 2)}
      </div>
    );
  }

  return (
    <div className="flex size-8 items-center justify-center rounded-full bg-meristem-grey-150 text-xs font-semibold text-meristem-grey-600 dark:bg-meristem-grey-800 dark:text-meristem-grey-300">
      {symbol.slice(0, 2)}
    </div>
  );
}

export function StockCard({ stock, className }: StockCardProps) {
  const isPositive = stock.change >= 0;
  const sparklineData =
    stock.sparklineData?.map((value, index) => ({ index, value })) || [];

  return (
    <div
      className={cn(
        "flex min-w-[180px] flex-col rounded-xl border border-meristem-grey-200 bg-white p-4 dark:border-meristem-grey-800 dark:bg-meristem-grey-900",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <StockLogo symbol={stock.symbol} logo={stock.logo} />
          <span className="text-sm font-medium text-meristem-grey-800 dark:text-white">
            {stock.name}
          </span>
        </div>
        <div className="text-right">
          <span className="text-xs font-medium text-meristem-grey-500 dark:text-meristem-grey-400">
            {stock.symbol}
          </span>
          <p
            className={cn(
              "text-xs font-semibold",
              isPositive ? "text-msbl-green" : "text-error"
            )}
          >
            {isPositive ? "+" : ""}
            {stock.change.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="mt-3">
        <p className="text-xs text-meristem-grey-400 dark:text-meristem-grey-500">
          Current Value
        </p>
        <div className="flex items-end justify-between">
          <p className="text-lg font-bold text-meristem-grey-900 dark:text-white">
            ₦
            {stock.currentValue.toLocaleString("en-NG", {
              minimumFractionDigits: 2,
            })}
          </p>
          {sparklineData.length > 0 && (
            <div className="h-8 w-16">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklineData}>
                  <defs>
                    <linearGradient
                      id={`gradient-${stock.symbol}`}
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
                    fill={`url(#gradient-${stock.symbol})`}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
