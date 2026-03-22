"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { MarketMover } from "./types";
import { TriangleIcon } from "lucide-react";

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
    <Link
      href={`/msbl/buy-stocks/${mover.symbol}`}
      className="flex h-[85px] w-[120px] shrink-0 flex-col items-center justify-center rounded-xl border border-meristem-grey-150 bg-white p-2 transition-all hover:scale-[1.02] dark:border-dark-500 dark:bg-meristem-grey-900"
    >
      <div
        className={cn(
          "flex items-center gap-1 text-sm font-medium",
          isGainer ? "text-msbl-green-300" : "text-error"
        )}
      >
        <TriangleIcon
          className={cn("size-3", !isGainer && "rotate-180")}
          fill="currentColor"
        />
        {isGainer ? "+" : ""}
        {mover.changePercent.toFixed(2)}%
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        {mover.logo ? (
          <Image
            src={mover.logo}
            alt={mover.symbol}
            width={24}
            height={24}
            className="size-6 object-contain"
          />
        ) : (
          <div className="flex size-6 items-center justify-center text-[10px] font-bold text-meristem-grey-600 dark:text-meristem-grey-300">
            {mover.symbol.slice(0, 2)}
          </div>
        )}
        <div className="flex flex-col">
          <span className="text-sm text-meristem-grey-500 dark:text-dark-100">
            {mover.symbol}
          </span>
          <p className="text-xs text-meristem-grey-500 dark:text-dark-100">
            ₦{mover.price.toLocaleString("en-NG", { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>
    </Link>
  );
}

export function MarketMoversCard({
  gainers,
  losers,
  className,
}: MarketMoversCardProps) {
  return (
    <div className={cn("space-y-4", className)}>
      <h3 className="text-sm text-meristem-grey-500 dark:text-dark-200">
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
