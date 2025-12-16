"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { WatchlistItem } from "./types";
import { Plus, TriangleIcon } from "lucide-react";

interface WatchlistCardProps {
  items: WatchlistItem[];
  className?: string;
}

export function WatchlistCard({ items, className }: WatchlistCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-meristem-grey-75 p-5 dark:border dark:border-dark-500 dark:bg-dark-700",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm text-meristem-grey-800 dark:text-white">
          Watchlist
        </h3>
        <Link
          href="/msbl/buy-stocks"
          className="flex h-7 items-center gap-1 rounded-[16px] bg-msbl-green-100 px-3 text-[10px] text-meristem-grey-800 transition-colors hover:bg-msbl-green-200 dark:bg-dark-green-100/15 dark:text-dark-100 dark:hover:bg-dark-green-100/25"
        >
          <Plus className="size-3" />
          Add New
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {items.map((item) => {
          const isPositive = item.changePercent >= 0;
          return (
            <Link
              key={item.symbol}
              href={`/msbl/buy-stocks/${item.symbol}`}
              className="flex items-center justify-between rounded-xl bg-white p-3 transition-all hover:scale-[1.02] dark:bg-dark-550"
            >
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-meristem-grey-800">
                  {item.logo ? (
                    <Image
                      src={item.logo}
                      alt={item.symbol}
                      width={40}
                      height={40}
                      className="size-full object-contain"
                    />
                  ) : (
                    <span className="text-xs font-bold text-meristem-grey-600 dark:text-meristem-grey-300">
                      {item.symbol.slice(0, 2)}
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-meristem-grey-700 dark:text-dark-100">
                    {item.symbol}
                  </p>
                  <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                    {item.name}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-meristem-grey-600 dark:text-dark-100">
                  ₦
                  {item.price.toLocaleString("en-NG", {
                    minimumFractionDigits: 2,
                  })}
                </p>
                <div
                  className={cn(
                    "flex items-center justify-end gap-1 text-xs font-medium",
                    isPositive ? "text-msbl-green-300" : "text-error"
                  )}
                >
                  <TriangleIcon
                    className={cn("size-2.5", !isPositive && "rotate-180")}
                    fill="currentColor"
                  />
                  {Math.abs(item.changePercent).toFixed(2)}%
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
