"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import type { StockListing } from "@/data/stocks-mock-data";

interface StockListingCardProps {
  stock: StockListing;
  href?: string;
  onClick?: () => void;
  className?: string;
}

export function StockListingCard({
  stock,
  href,
  onClick,
  className,
}: StockListingCardProps) {
  const isPositive = stock.changePercent > 0;
  const isNeutral = stock.changePercent === 0;
  const sparklineData = stock.sparklineData.map((value, index) => ({
    index,
    value,
  }));

  const cardContent = (
    <>
      <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white sm:size-12 dark:bg-dark-500">
        <Image
          src={stock.logo}
          alt={stock.symbol}
          width={48}
          height={48}
          className="size-8 object-contain sm:size-10"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <p className="truncate text-xs font-medium text-meristem-grey-700 sm:text-sm dark:text-dark-100">
          {stock.symbol}
        </p>
        <p className="truncate text-[10px] text-meristem-grey-400 sm:text-xs dark:text-dark-200">
          {stock.fullName}
        </p>
      </div>

      <div className="h-8 w-16 shrink-0 sm:h-10 sm:w-20">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={sparklineData}>
            <defs>
              <linearGradient
                id={`listing-gradient-${stock.symbol}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={
                    isPositive ? "#28b67a" : isNeutral ? "#868D96" : "#ff0000"
                  }
                  stopOpacity={0.3}
                />
                <stop
                  offset="100%"
                  stopColor={
                    isPositive ? "#28b67a" : isNeutral ? "#868D96" : "#ff0000"
                  }
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="value"
              stroke={
                isPositive ? "#28b67a" : isNeutral ? "#868D96" : "#ff0000"
              }
              strokeWidth={1.5}
              fill={`url(#listing-gradient-${stock.symbol})`}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex shrink-0 flex-col items-end">
        <p className="text-xs font-medium text-meristem-grey-700 sm:text-sm dark:text-dark-100">
          ₦{stock.price.toLocaleString("en-NG", { minimumFractionDigits: 2 })}
        </p>
        <p
          className={cn(
            "text-[10px] sm:text-xs",
            isPositive
              ? "text-msbl-green-300"
              : isNeutral
              ? "text-meristem-grey-400 dark:text-dark-200"
              : "text-error"
          )}
        >
          {isPositive ? "▲" : isNeutral ? "" : "▼"}{" "}
          {Math.abs(stock.changePercent).toFixed(2)}%
        </p>
      </div>
    </>
  );

  const defaultHref = `/msbl/buy-stocks/${stock.symbol}`;

  if (href !== undefined || !onClick) {
    return (
      <Link
        href={href ?? defaultHref}
        className={cn(
          "flex w-full items-center gap-2 rounded-xl p-3 transition-all sm:gap-3 md:hover:scale-[1.02]",
          "bg-meristem-grey-75 border border-dark-150/50",
          "dark:bg-dark-700 dark:border-dark-500",
          className
        )}
      >
        {cardContent}
      </Link>
    );
  }

  return (
    <div
      onClick={onClick}
      className={cn(
        "flex w-full cursor-pointer items-center gap-2 rounded-xl p-3 transition-all sm:gap-3 md:hover:scale-[1.02]",
        "bg-meristem-grey-75 border border-dark-150/50",
        "dark:bg-dark-700 dark:border-dark-500",
        className
      )}
    >
      {cardContent}
    </div>
  );
}
