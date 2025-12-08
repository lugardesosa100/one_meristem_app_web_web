"use client";

import { cn } from "@/lib/utils";
import { MarketMover } from "./types";
import { TrendingUp, TrendingDown } from "lucide-react";

interface MarketMoversCardProps {
  gainers: MarketMover[];
  losers: MarketMover[];
  className?: string;
}

function MoverItem({
  mover,
  type,
}: {
  mover: MarketMover;
  type: "gainer" | "loser";
}) {
  const isGainer = type === "gainer";

  return (
    <div className="flex min-w-[120px] flex-col items-center rounded-xl border border-meristem-grey-100 p-3 dark:border-meristem-grey-800">
      <div
        className={cn(
          "flex items-center gap-1 text-sm font-semibold",
          isGainer ? "text-msbl-green" : "text-error"
        )}
      >
        {isGainer ? (
          <TrendingUp className="size-4" />
        ) : (
          <TrendingDown className="size-4" />
        )}
        {isGainer ? "+" : ""}
        {mover.changePercent.toFixed(2)}%
      </div>
      <div className="mt-2 flex items-center gap-2">
        <div className="flex size-6 items-center justify-center rounded-full bg-meristem-grey-150 text-[10px] font-bold text-meristem-grey-600 dark:bg-meristem-grey-800 dark:text-meristem-grey-300">
          {mover.symbol.slice(0, 2)}
        </div>
        <span className="text-sm font-medium text-meristem-grey-800 dark:text-white">
          {mover.symbol}
        </span>
      </div>
      <p className="mt-1 text-xs text-meristem-grey-400 dark:text-meristem-grey-500">
        ₦{mover.price.toLocaleString("en-NG", { minimumFractionDigits: 2 })}
      </p>
    </div>
  );
}

export function MarketMoversCard({
  gainers,
  losers,
  className,
}: MarketMoversCardProps) {
  return (
    <div className={cn("space-y-4", className)}>
      <h3 className="font-semibold text-meristem-grey-800 dark:text-white">
        Market Movers
      </h3>

      <div className="space-y-4">
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {gainers.map((mover) => (
            <MoverItem key={mover.symbol} mover={mover} type="gainer" />
          ))}
        </div>

        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {losers.map((mover) => (
            <MoverItem key={mover.symbol} mover={mover} type="loser" />
          ))}
        </div>
      </div>
    </div>
  );
}
