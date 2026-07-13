"use client";

import { useState } from "react";
import Image from "next/image";
import { Star } from "lucide-react";
import { FormTabs } from "@/components/ui/form-tabs";
import { cn, formatNumber } from "@/lib/utils";

export interface PortfolioMarketUpdateItem {
  symbol: string;
  name: string;
  logo?: string;
  price: number;
  triggerPrice: number;
}

const TABS = ["Top picks", "Gainer", "Losers", "Watchlist"] as const;
type Tab = (typeof TABS)[number];

interface PortfolioMarketUpdatesCardProps {
  topPicks: PortfolioMarketUpdateItem[];
  gainers: PortfolioMarketUpdateItem[];
  losers: PortfolioMarketUpdateItem[];
  watchlist: PortfolioMarketUpdateItem[];
  onViewAll?: () => void;
}

export function PortfolioMarketUpdatesCard({
  topPicks,
  gainers,
  losers,
  watchlist,
  onViewAll,
}: PortfolioMarketUpdatesCardProps) {
  const [activeTab, setActiveTab] = useState<Tab>("Watchlist");
  const [watchlisted, setWatchlisted] = useState<Set<string>>(
    () => new Set(watchlist.map((item) => item.symbol))
  );

  const itemsByTab: Record<Tab, PortfolioMarketUpdateItem[]> = {
    "Top picks": topPicks,
    Gainer: gainers,
    Losers: losers,
    Watchlist: watchlist,
  };
  const items = itemsByTab[activeTab];

  const toggleWatchlisted = (symbol: string) => {
    setWatchlisted((prev) => {
      const next = new Set(prev);
      if (next.has(symbol)) next.delete(symbol);
      else next.add(symbol);
      return next;
    });
  };

  return (
    <div className="rounded-2xl border border-meristem-grey-150 p-5 dark:border-dark-500">
      <div className="flex items-center justify-between">
        <h3 className="text-sm text-meristem-grey-800 dark:text-white">Market Updates</h3>
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs font-medium text-msbl-green-750 hover:underline dark:text-msbl-green"
          >
            View All
          </button>
        )}
      </div>

      <div className="mt-4">
        <FormTabs
          tabs={[...TABS]}
          activeTab={activeTab}
          onTabChange={(tab) => setActiveTab(tab as Tab)}
        />
      </div>

      <div className="mt-4 divide-y divide-meristem-grey-150 dark:divide-dark-500">
        {items.length === 0 ? (
          <p className="text-sm text-meristem-grey-400 dark:text-dark-200">Nothing to show here.</p>
        ) : (
          items.map((item) => (
            <div key={item.symbol} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
              <div className="flex items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-dark-600">
                  {item.logo ? (
                    <Image src={item.logo} alt={item.symbol} width={36} height={36} className="size-full object-contain" />
                  ) : (
                    <span className="text-xs font-bold text-meristem-grey-600 dark:text-meristem-grey-300">
                      {item.symbol.slice(0, 2)}
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-meristem-grey-650 dark:text-white">{item.symbol}</p>
                  <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{item.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-meristem-grey-650 dark:text-white">
                    ₦{formatNumber(item.price)}
                  </p>
                  <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                    Trigger Price: ₦{formatNumber(item.triggerPrice)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleWatchlisted(item.symbol)}
                  aria-label={
                    watchlisted.has(item.symbol) ? "Remove from watchlist" : "Add to watchlist"
                  }
                  className="shrink-0"
                >
                  <Star
                    className={cn(
                      "size-4 transition-colors",
                      watchlisted.has(item.symbol)
                        ? "fill-amber-400 text-amber-400"
                        : "text-meristem-grey-300 dark:text-dark-200"
                    )}
                  />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
