"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { stocksData, type StockListing } from "@/data/stocks-mock-data";

export const INDEX_FILTERS = [
  { id: "all", label: "All", icon: "/svgs/bar-chart.svg" },
  { id: "ngx-30", label: "NGX 30", icon: "/svgs/ascending-bar-chart-tracking.svg" },
  { id: "ngx-lotus", label: "NGX Lotus Islamic", icon: "/svgs/moon.svg" },
  { id: "ngn-premium", label: "NGN Premium", icon: "/svgs/crystal-gem.svg" },
  { id: "etfs", label: "ETFs", icon: "/svgs/table-grid.svg" },
] as const;
export type IndexFilter = (typeof INDEX_FILTERS)[number]["id"];

export function getStocksForFilter(filter: IndexFilter): StockListing[] {
  switch (filter) {
    case "ngx-30":
      return stocksData.slice(0, 30);
    case "ngx-lotus":
      return stocksData.filter((_, index) => index % 3 === 0);
    case "ngn-premium":
      return stocksData.filter((stock) => stock.price >= 100);
    case "etfs":
      return stocksData.filter((_, index) => index % 4 === 0);
    default:
      return stocksData;
  }
}

interface StockIndexFiltersProps {
  value: IndexFilter;
  onChange: (filter: IndexFilter) => void;
  className?: string;
}

export function StockIndexFilters({ value, onChange, className }: StockIndexFiltersProps) {
  return (
    <div className={cn("flex gap-2 overflow-x-auto pb-1", className)}>
      {INDEX_FILTERS.map((filter) => (
        <button
          key={filter.id}
          type="button"
          onClick={() => onChange(filter.id)}
          className={cn(
            "flex shrink-0 flex-col items-center gap-1 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
            value === filter.id
              ? "border-msbl-green-750 bg-msbl-green-25 text-msbl-green-750 dark:border-msbl-green dark:bg-msbl-green/10 dark:text-msbl-green"
              : "border-meristem-grey-150 text-meristem-grey-500 dark:border-dark-500 dark:text-meristem-grey-200"
          )}
        >
          <Image src={filter.icon} alt="" width={20} height={20} className="size-5 shrink-0 object-contain" />
          {filter.label}
        </button>
      ))}
    </div>
  );
}
