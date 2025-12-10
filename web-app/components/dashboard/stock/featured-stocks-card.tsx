"use client";

import Image from "next/image";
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
    <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-meristem-grey-150 bg-[#FBFBFB] p-3 transition-colors dark:border-[#2C2C2C] dark:bg-[#181818] xs:gap-2 xs:p-3 sm:p-4">
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 xs:gap-2 sm:gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-meristem-grey-800 xs:size-10 sm:size-12">
            {stock.logo ? (
              <Image
                src={stock.logo}
                alt={stock.symbol}
                width={48}
                height={48}
                className="size-full object-contain"
              />
            ) : (
              <span className="text-xs font-bold text-meristem-grey-600 dark:text-meristem-grey-300">
                {stock.symbol.slice(0, 2)}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-meristem-grey-800 dark:text-white xs:text-sm sm:text-base">
              {stock.symbol}
            </p>
            <p className="truncate text-xs text-meristem-grey-400 dark:text-meristem-grey-500">
              {stock.name}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-baseline gap-2 xs:mt-3 xs:gap-2 sm:mt-4">
          <p className="text-base font-semibold text-meristem-grey-800 dark:text-white xs:text-base sm:text-lg">
            ₦
            {stock.currentPrice.toLocaleString("en-NG", {
              minimumFractionDigits: 2,
            })}
          </p>
          <p
            className={cn(
              "text-xs font-medium xs:text-xs sm:text-sm",
              isPositive ? "text-msbl-green" : "text-error"
            )}
          >
            {isPositive ? "+" : "-"}₦{Math.abs(stock.change).toFixed(2)} (
            {Math.abs(stock.changePercent).toFixed(2)}%)
          </p>
        </div>
      </div>

      {sparklineData.length > 0 && (
        <div className="h-10 w-16 shrink-0 xs:h-10 xs:w-14 sm:h-12 sm:w-20">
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

      <div className="grid grid-cols-1 gap-2 xs:grid-cols-2 xs:gap-3">
        {stocks.map((stock) => (
          <FeaturedStockItem key={stock.symbol} stock={stock} />
        ))}
      </div>
    </div>
  );
}
