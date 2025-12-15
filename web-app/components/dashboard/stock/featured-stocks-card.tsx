"use client";

import Image from "next/image";
import Link from "next/link";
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
    <Link
      href={`/msbl/buy-stocks/${stock.symbol}`}
      className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-meristem-grey-150 bg-meristem-grey-350 p-3 transition-all hover:scale-[1.02] dark:border-dark-500 dark:bg-dark-700 xs:gap-2 xs:p-3 sm:p-4"
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 xs:gap-2 sm:gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full xs:size-10 sm:size-12">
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
            <p className="truncate text-sm text-meristem-grey-700 dark:text-dark-100 xs:text-sm sm:text-base">
              {stock.symbol}
            </p>
            <p className="truncate text-xs text-meristem-grey-400 dark:text-dark-200">
              {stock.name}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-baseline gap-2 xs:mt-3 xs:gap-2 sm:mt-4">
          <p className="text-sm font-medium text-meristem-grey-600 dark:text-dark-100 xs:text-sm sm:text-sm">
            ₦
            {stock.currentPrice.toLocaleString("en-NG", {
              minimumFractionDigits: 2,
            })}
          </p>
          <p
            className={cn(
              "text-[10px] font-medium xs:text-[10px] sm:text-[10px]",
              isPositive ? "text-msbl-green-300" : "text-error"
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
    </Link>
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
        <h3 className="text-sm text-meristem-grey-500 dark:text-dark-100">
          Featured Stocks
        </h3>
        <button
          onClick={onSeeMore}
          className="text-xs font-medium text-meristem-grey-500 transition-colors hover:text-[var(--subsidiary-primary)] dark:text-dark-200"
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
