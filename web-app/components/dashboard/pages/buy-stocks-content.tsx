"use client";

import { useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Search, ArrowUpDown, Star } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { Input } from "@/components/ui/input";
import { PageBreadcrumb } from "@/components/dashboard/stock/page-breadcrumb";
import {
  StockIndexFilters,
  INDEX_FILTERS,
  getStocksForFilter,
  type IndexFilter,
} from "@/components/dashboard/stock/stock-index-filters";
import { type StockListing } from "@/data/stocks-mock-data";
import { cn, formatNumber } from "@/lib/utils";
import {
  contentFadeIn,
  staggerChildren,
} from "@/components/dashboard/animation-variants";

function seededValue(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return Math.abs(x - Math.floor(x));
}

function getVolume(symbol: string): string {
  let seed = 0;
  for (let i = 0; i < symbol.length; i++) seed += symbol.charCodeAt(i) * (i + 1);
  const volume = Math.floor(seededValue(seed) * 9_500_000) + 500_000;
  return `${(volume / 1_000_000).toFixed(1)}M`;
}

export function BuyStocksContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [indexFilter, setIndexFilter] = useState<IndexFilter>("all");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const sectorLabel = useMemo(
    () => INDEX_FILTERS.find((f) => f.id === indexFilter)?.label ?? "All",
    [indexFilter]
  );

  const filteredAndSortedStocks = useMemo(() => {
    const base = getStocksForFilter(indexFilter);
    const q = searchQuery.trim().toLowerCase();
    const matched = q
      ? base.filter(
          (stock) =>
            stock.symbol.toLowerCase().includes(q) ||
            stock.fullName.toLowerCase().includes(q)
        )
      : base;
    return [...matched].sort((a, b) =>
      sortOrder === "asc" ? a.price - b.price : b.price - a.price
    );
  }, [indexFilter, searchQuery, sortOrder]);

  const toggleSortOrder = () => {
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const handleBuy = (symbol: string) => router.push(`/msbl/buy-stocks/${symbol}?action=buy`);
  const handleSell = (symbol: string) => router.push(`/msbl/buy-stocks/${symbol}?action=sell`);

  return (
    <motion.div
      className="w-full space-y-4 sm:space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBreadcrumb items={[{ label: "Stocks List" }]} />
      </motion.div>

      <motion.div
        variants={contentFadeIn}
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <h1 className="text-lg font-semibold text-meristem-grey-700 dark:text-white">
          Search for Stocks
        </h1>
        <div className="relative sm:w-[280px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-meristem-grey-300 dark:text-dark-200" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for stocks"
            className="h-10 rounded-xl border-meristem-grey-150 bg-meristem-grey-120 pl-9 text-sm dark:border-dark-500 dark:bg-dark-700"
          />
        </div>
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <StockIndexFilters value={indexFilter} onChange={setIndexFilter} />
      </motion.div>

      <motion.div
        variants={contentFadeIn}
        className="flex items-center justify-between"
      >
        <p className="text-sm font-medium text-meristem-grey-500 dark:text-meristem-grey-200">
          {sectorLabel} Sectors
        </p>
        <button
          onClick={toggleSortOrder}
          className="flex items-center gap-1 text-xs font-medium text-meristem-grey-500 transition-colors hover:text-[var(--subsidiary-primary)] sm:text-sm dark:text-dark-100 dark:hover:text-[var(--subsidiary-primary)]"
        >
          Value
          <ArrowUpDown className="size-3.5" />
        </button>
      </motion.div>

      <motion.div variants={contentFadeIn} className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-separate border-spacing-0">
          <thead>
            <tr className="bg-neutral-350 text-left text-xs text-meristem-grey-500 dark:border-dark-500 dark:text-dark-200">
              <th className="rounded-tl-lg py-3 pl-4 pr-3 font-normal">Symbol</th>
              <th className="py-3 px-4 font-normal">Current Price</th>
              <th className="py-3 px-4 font-normal">Change</th>
              <th className="py-3 px-4 font-normal">24h Change</th>
              <th className="py-3 px-4 font-normal">Volume</th>
              <th className="rounded-tr-lg py-3 pl-4 pr-4 font-normal">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-meristem-grey-150 dark:divide-dark-500">
            {filteredAndSortedStocks.map((stock) => (
              <StockTableRow
                key={stock.symbol}
                stock={stock}
                onBuy={() => handleBuy(stock.symbol)}
                onSell={() => handleSell(stock.symbol)}
              />
            ))}
          </tbody>
        </table>
      </motion.div>

      {filteredAndSortedStocks.length === 0 && (
        <motion.div
          variants={contentFadeIn}
          className="flex flex-col items-center justify-center py-12"
        >
          <p className="text-meristem-grey-400 dark:text-dark-200">
            No stocks found matching your criteria
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}

function StockTableRow({
  stock,
  onBuy,
  onSell,
}: {
  stock: StockListing;
  onBuy: () => void;
  onSell: () => void;
}) {
  const [isFavorite, setIsFavorite] = useState(false);
  const isPositive = stock.changePercent > 0;
  const isNeutral = stock.changePercent === 0;
  const sparklineData = stock.sparklineData.map((value, index) => ({ index, value }));
  const volume = useMemo(() => getVolume(stock.symbol), [stock.symbol]);

  return (
    <tr className="text-sm">
      <td className="py-3 pl-4 pr-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsFavorite((prev) => !prev);
            }}
            className="shrink-0 text-meristem-grey-300 transition-colors hover:text-[var(--subsidiary-primary)] dark:text-dark-300"
          >
            <Star
              className={cn(
                "size-4",
                isFavorite && "fill-[var(--subsidiary-primary)] text-[var(--subsidiary-primary)]"
              )}
            />
          </button>
          <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-dark-600">
            <Image
              src={stock.logo}
              alt={stock.symbol}
              width={36}
              height={36}
              className="size-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium text-meristem-grey-700 dark:text-white">{stock.symbol}</p>
            <p className="truncate text-xs text-meristem-grey-400 dark:text-dark-200">{stock.fullName}</p>
          </div>
        </div>
      </td>
      <td className="px-4 font-medium text-meristem-grey-700 dark:text-white">
        ₦{formatNumber(stock.price)}
      </td>
      <td
        className={cn(
          "px-4 font-medium",
          isPositive ? "text-msbl-green-750 dark:text-msbl-green" : isNeutral ? "text-meristem-grey-400 dark:text-dark-200" : "text-error"
        )}
      >
        {isPositive ? "+" : ""}
        {stock.changePercent.toFixed(2)}%
      </td>
      <td className="px-4">
        <div className="h-8 w-20">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparklineData}>
              <defs>
                <linearGradient id={`stocks-list-gradient-${stock.symbol}`} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={isPositive ? "#28b67a" : isNeutral ? "#868D96" : "#ff0000"}
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="100%"
                    stopColor={isPositive ? "#28b67a" : isNeutral ? "#868D96" : "#ff0000"}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="value"
                stroke={isPositive ? "#28b67a" : isNeutral ? "#868D96" : "#ff0000"}
                strokeWidth={1.5}
                fill={`url(#stocks-list-gradient-${stock.symbol})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </td>
      <td className="px-4 text-meristem-grey-500 dark:text-dark-100">{volume}</td>
      <td className="py-3 pl-4 pr-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBuy}
            className="rounded-3xl bg-[#0351D7] px-8 py-2 text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#023fab]"
          >
            Buy
          </button>
          <button
            type="button"
            onClick={onSell}
            className="rounded-3xl bg-[#FF000014] px-8 py-2 text-xs font-medium text-[#FF0000] transition-colors hover:bg-[#FF000029]"
          >
            Sell
          </button>
          <Link
            href={`/msbl/buy-stocks/${stock.symbol}`}
            className="rounded-3xl border border-meristem-grey-150 bg-[#FFFFFF] px-8 py-2 text-xs font-medium text-[#090909] transition-colors hover:bg-meristem-grey-75 dark:border-dark-500 dark:bg-dark-700 dark:text-dark-100 dark:hover:bg-dark-600"
          >
            View
          </Link>
        </div>
      </td>
    </tr>
  );
}
