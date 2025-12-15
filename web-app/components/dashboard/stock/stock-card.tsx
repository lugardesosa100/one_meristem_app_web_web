"use client";

import Image from "next/image";
import Link from "next/link";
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
      <div className="flex size-6 items-center justify-center text-xs font-semibold text-meristem-grey-600">
        {symbol.slice(0, 2)}
      </div>
    );
  }

  return (
    <Image
      src={logo}
      alt={symbol}
      width={24}
      height={24}
      className="size-6 object-contain"
    />
  );
}

export function StockCard({ stock, className }: StockCardProps) {
  const isPositive = stock.change >= 0;
  const sparklineData =
    stock.sparklineData?.map((value, index) => ({ index, value })) || [];

  return (
    <Link
      href={`/msbl/buy-stocks/${stock.symbol}`}
      className={cn(
        "flex w-[220px] shrink-0 flex-col rounded-xl p-4 transition-all hover:scale-[1.02]",
        className
      )}
      style={{ backgroundColor: stock.backgroundColor || "#C7F6E6" }}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <StockLogo symbol={stock.symbol} logo={stock.logo} />
          <span className="text-xs font-medium text-meristem-grey-600">
            {stock.name}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between">
        <div>
          <p className="text-xs text-meristem-grey-300">Current Value</p>
          <p className="text-lg font-medium text-meristem-grey-900">
            ₦
            {stock.currentValue.toLocaleString("en-NG", {
              minimumFractionDigits: 2,
            })}
          </p>
        </div>
        <div className="text-right">
          <p
            className={cn(
              "text-sm font-semibold",
              isPositive ? "text-msbl-green" : "text-error"
            )}
          >
            {isPositive ? "+" : ""}
            {stock.changePercent.toFixed(2)}%
          </p>
          {sparklineData.length > 0 && (
            <div className="mt-1 h-6 w-14">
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
    </Link>
  );
}
