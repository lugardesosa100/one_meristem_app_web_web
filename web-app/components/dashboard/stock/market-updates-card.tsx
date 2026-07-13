"use client";

import { useState } from "react";
import Image from "next/image";
import { FormTabs } from "@/components/ui/form-tabs";
import { cn, formatNumber } from "@/lib/utils";

export interface MarketUpdateItem {
  symbol: string;
  name: string;
  logo?: string;
  price: number;
  targetPrice: number;
  action: "Buy" | "Sell";
}

const TABS = ["Top picks", "Gainer", "Losers", "Watchlist"] as const;
type Tab = (typeof TABS)[number];

interface MarketUpdatesCardProps {
  topPicks: MarketUpdateItem[];
  gainers: MarketUpdateItem[];
  losers: MarketUpdateItem[];
  watchlist: MarketUpdateItem[];
  onViewAll?: () => void;
}

export function MarketUpdatesCard({
  topPicks,
  gainers,
  losers,
  watchlist,
  onViewAll,
}: MarketUpdatesCardProps) {
  const [activeTab, setActiveTab] = useState<Tab>("Top picks");

  const itemsByTab: Record<Tab, MarketUpdateItem[]> = {
    "Top picks": topPicks,
    Gainer: gainers,
    Losers: losers,
    Watchlist: watchlist,
  };
  const items = itemsByTab[activeTab];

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
                  <span
                    className={cn(
                      "mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium",
                      item.action === "Buy"
                        ? "bg-msbl-green-25 text-msbl-green-750 dark:bg-msbl-green/10 dark:text-msbl-green"
                        : "bg-error-75 text-error dark:bg-error/10"
                    )}
                  >
                    {item.action}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-meristem-grey-650 dark:text-white">
                  ₦{formatNumber(item.price)}
                </p>
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                  Target Price: <span className="text-mwml-purple"> ₦{formatNumber(item.targetPrice)} </span>
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
