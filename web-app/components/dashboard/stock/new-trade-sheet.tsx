"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Search, ChevronRight, ArrowUpDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogBody,
} from "@/components/ui/side-dialog";
import { cn, formatNumber } from "@/lib/utils";
import { type StockListing } from "@/data/stocks-mock-data";
import {
  StockIndexFilters,
  getStocksForFilter,
  type IndexFilter,
} from "@/components/dashboard/stock/stock-index-filters";

interface NewTradeSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewTradeSheet({ open, onOpenChange }: NewTradeSheetProps) {
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [indexFilter, setIndexFilter] = useState<IndexFilter>("all");
  const [valueSortOrder, setValueSortOrder] = useState<"asc" | "desc">("desc");

  const resetState = () => {
    setSearchQuery("");
    setIndexFilter("all");
    setValueSortOrder("desc");
  };

  const handleSheetOpenChange = (next: boolean) => {
    if (!next) resetState();
    onOpenChange(next);
  };

  const filteredStocks = useMemo(() => {
    const base = getStocksForFilter(indexFilter);
    const q = searchQuery.trim().toLowerCase();
    const matched = q
      ? base.filter(
          (stock) => stock.symbol.toLowerCase().includes(q) || stock.fullName.toLowerCase().includes(q)
        )
      : base;
    return [...matched].sort((a, b) =>
      valueSortOrder === "asc" ? a.price - b.price : b.price - a.price
    );
  }, [indexFilter, searchQuery, valueSortOrder]);

  const toggleValueSortOrder = () => {
    setValueSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const handleSelectStock = (stock: StockListing) => {
    handleSheetOpenChange(false);
    router.push(`/msbl/buy-stocks/${stock.symbol}`);
  };

  return (
    <SideDialog open={open} onOpenChange={handleSheetOpenChange}>
      <SideDialogContent className="sm:max-w-[480px]">
        <SideDialogHeader showBack={false} showClose>
          <SideDialogTitle>Search for Stock</SideDialogTitle>
        </SideDialogHeader>

        <SideDialogBody className="space-y-5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-meristem-grey-300 dark:text-dark-200" />
            <Input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for a stock"
              className="h-11 rounded-xl border-meristem-grey-150 bg-meristem-grey-120 pl-9 text-sm dark:border-dark-500 dark:bg-dark-700"
            />
          </div>

          <StockIndexFilters value={indexFilter} onChange={setIndexFilter} />

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-medium text-meristem-grey-500 dark:text-meristem-grey-200">
                Select Stock
              </p>
              <button
                type="button"
                onClick={toggleValueSortOrder}
                className="flex items-center gap-1 text-xs font-medium text-meristem-grey-500 transition-colors hover:text-msbl-green-750 dark:text-meristem-grey-200 dark:hover:text-msbl-green"
              >
                Value
                <ArrowUpDown className="size-3.5" />
              </button>
            </div>
            <div className="divide-y divide-meristem-grey-150 dark:divide-dark-500">
              {filteredStocks.map((stock) => (
                <button
                  key={stock.symbol}
                  type="button"
                  onClick={() => handleSelectStock(stock)}
                  className="flex w-full items-center gap-3 py-3 text-left"
                >
                  <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-dark-600">
                    <Image
                      src={stock.logo}
                      alt={stock.symbol}
                      width={36}
                      height={36}
                      className="size-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-meristem-grey-650 dark:text-white">
                      {stock.symbol}
                    </p>
                    <p className="truncate text-xs text-meristem-grey-400 dark:text-dark-200">
                      {stock.fullName}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-medium text-meristem-grey-650 dark:text-white">
                      ₦{formatNumber(stock.price)}
                    </p>
                    <p
                      className={cn(
                        "text-xs font-medium",
                        stock.changePercent >= 0
                          ? "text-msbl-green-750 dark:text-msbl-green"
                          : "text-error"
                      )}
                    >
                      {stock.changePercent >= 0 ? "+" : ""}
                      {stock.changePercent.toFixed(2)}%
                    </p>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-meristem-grey-300 dark:text-dark-200" />
                </button>
              ))}
            </div>
          </div>
        </SideDialogBody>
      </SideDialogContent>
    </SideDialog>
  );
}
