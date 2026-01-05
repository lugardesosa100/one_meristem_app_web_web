"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { Search, Calendar, SlidersHorizontal, Eye } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";
import { Checkbox } from "@/components/ui/checkbox";
import { PageBreadcrumb } from "@/components/dashboard/stock/page-breadcrumb";
import {
  getFilteredTrades,
  type TradeStatus,
  type TradeHistoryItem,
} from "@/data/trade-history-mock-data";
import {
  contentFadeIn,
  staggerChildren,
  transactionRowVariant,
} from "@/components/dashboard/animation-variants";

type FilterType = "all" | "buy" | "sell";

const filterTabs: { id: FilterType; label: string }[] = [
  { id: "all", label: "All" },
  { id: "buy", label: "Buy" },
  { id: "sell", label: "Sell" },
];

const statusConfig: Record<
  TradeStatus,
  { label: string; className: string; dotClassName: string }
> = {
  processing: {
    label: "Processing",
    className:
      "border-warning text-warning bg-transparent dark:border-warning-300 dark:text-warning-300",
    dotClassName: "bg-warning dark:bg-warning-300",
  },
  success: {
    label: "Success",
    className:
      "border-msbl-green text-msbl-green bg-transparent dark:border-msbl-green-200 dark:text-msbl-green-200",
    dotClassName: "bg-msbl-green dark:bg-msbl-green-200",
  },
  declined: {
    label: "Declined",
    className:
      "border-error text-error bg-transparent dark:border-error-200 dark:text-error-200",
    dotClassName: "bg-error dark:bg-error-200",
  },
};

function StatusBadge({ status }: { status: TradeStatus }) {
  const config = statusConfig[status];
  return (
    <Badge
      variant="outline"
      className={cn("gap-1.5 px-2.5 py-1 text-xs font-medium", config.className)}
    >
      <span className={cn("size-1.5 rounded-full", config.dotClassName)} />
      {config.label}
    </Badge>
  );
}

export function TradeHistoryContent() {
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTrades, setSelectedTrades] = useState<Set<string>>(new Set());
  const pageSize = 6;

  const { trades, totalPages, totalCount } = useMemo(() => {
    return getFilteredTrades(activeFilter, searchQuery, currentPage, pageSize);
  }, [activeFilter, searchQuery, currentPage]);

  const handleFilterChange = (filter: FilterType) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const toggleSelectAll = () => {
    if (selectedTrades.size === trades.length) {
      setSelectedTrades(new Set());
    } else {
      setSelectedTrades(new Set(trades.map((t) => t.id)));
    }
  };

  const toggleSelectTrade = (id: string) => {
    const newSelected = new Set(selectedTrades);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedTrades(newSelected);
  };

  const getVisiblePages = () => {
    const pages: (number | "ellipsis")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1, 2, 3);
      if (currentPage > 4) pages.push("ellipsis");
      if (currentPage > 3 && currentPage < totalPages - 2) {
        pages.push(currentPage);
      }
      if (currentPage < totalPages - 3) pages.push("ellipsis");
      pages.push(totalPages - 2, totalPages - 1, totalPages);
    }
    return [...new Set(pages)];
  };

  return (
    <motion.div
      className="w-full max-w-[1100px] space-y-4 sm:space-y-6 xl:mx-auto"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBreadcrumb items={[{ label: "Trade History" }]} />
      </motion.div>

      <motion.div variants={contentFadeIn} className="flex flex-wrap gap-2">
        {filterTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleFilterChange(tab.id)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-medium transition-all",
              activeFilter === tab.id
                ? "border-transparent bg-[var(--subsidiary-primary)] text-white"
                : "border-meristem-grey-200 bg-transparent text-meristem-grey-500 hover:bg-meristem-grey-75 dark:border-dark-400 dark:text-dark-200 dark:hover:bg-dark-550"
            )}
          >
            {tab.label}
          </button>
        ))}
      </motion.div>

      <motion.div
        variants={contentFadeIn}
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-meristem-grey-300 dark:text-dark-200" />
          <Input
            type="text"
            placeholder="Search for trades"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="h-11 rounded-lg border-meristem-grey-150 bg-white pl-10 text-sm placeholder:text-meristem-grey-300 focus:border-[var(--subsidiary-primary)] focus:ring-0 dark:border-dark-400 dark:bg-dark-650 dark:placeholder:text-dark-200"
          />
        </div>

        <div className="flex items-center gap-3">
          <button className="flex h-11 items-center gap-2 rounded-lg border border-meristem-grey-150 bg-white px-4 text-sm text-meristem-grey-500 transition-colors hover:bg-meristem-grey-75 dark:border-dark-400 dark:bg-dark-650 dark:text-dark-200 dark:hover:bg-dark-550">
            <Calendar className="size-4" />
            <span className="hidden sm:inline">Jan 6, 2022 – Jan 13, 2022</span>
            <span className="sm:hidden">Date Range</span>
          </button>
          <button className="flex h-11 items-center gap-2 rounded-lg border border-meristem-grey-150 bg-white px-4 text-sm text-meristem-grey-500 transition-colors hover:bg-meristem-grey-75 dark:border-dark-400 dark:bg-dark-650 dark:text-dark-200 dark:hover:bg-dark-550">
            <SlidersHorizontal className="size-4" />
            Filters
          </button>
        </div>
      </motion.div>

      <motion.div
        variants={contentFadeIn}
        className="overflow-hidden rounded-xl border border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700"
      >
        <div className="hidden lg:block">
          <Table>
            <TableHeader>
              <TableRow className="border-meristem-grey-150 bg-white hover:bg-white dark:border-dark-500 dark:bg-dark-700 dark:hover:bg-dark-700">
                <TableHead className="w-12 px-4 py-4">
                  <Checkbox
                    checked={
                      trades.length > 0 && selectedTrades.size === trades.length
                    }
                    onCheckedChange={toggleSelectAll}
                    className="border-meristem-grey-200 dark:border-dark-400"
                  />
                </TableHead>
                <TableHead className="px-4 py-4 text-xs font-medium text-meristem-grey-400 dark:text-dark-200">
                  Trade
                </TableHead>
                <TableHead className="px-4 py-4 text-center text-xs font-medium text-meristem-grey-400 dark:text-dark-200">
                  Order amount
                </TableHead>
                <TableHead className="px-4 py-4 text-center text-xs font-medium text-meristem-grey-400 dark:text-dark-200">
                  <div className="flex items-center justify-center gap-1">
                    Delivery date
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      className="text-meristem-grey-400 dark:text-dark-200"
                    >
                      <path
                        d="M6 2.5V9.5M6 9.5L3 6.5M6 9.5L9 6.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </TableHead>
                <TableHead className="px-4 py-4 text-center text-xs font-medium text-meristem-grey-400 dark:text-dark-200">
                  Status
                </TableHead>
                <TableHead className="w-20 px-4 py-4" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {trades.map((trade, index) => (
                <motion.tr
                  key={trade.id}
                  variants={transactionRowVariant}
                  initial="initial"
                  animate="animate"
                  custom={index}
                  className="border-meristem-grey-150 transition-colors hover:bg-meristem-grey-50 dark:border-dark-500 dark:hover:bg-dark-650"
                >
                  <TableCell className="px-4 py-4">
                    <Checkbox
                      checked={selectedTrades.has(trade.id)}
                      onCheckedChange={() => toggleSelectTrade(trade.id)}
                      className="border-meristem-grey-200 dark:border-dark-400"
                    />
                  </TableCell>
                  <TableCell className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-meristem-grey-75 dark:bg-dark-550">
                        <Image
                          src={trade.logo}
                          alt={trade.symbol}
                          width={32}
                          height={32}
                          className="size-8 object-contain"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-meristem-grey-700 dark:text-dark-100">
                          {trade.symbol}
                        </p>
                        <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                          {trade.stockName}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-4 text-center text-sm font-medium text-meristem-grey-700 dark:text-dark-100">
                    ₦{" "}
                    {trade.orderAmount.toLocaleString("en-NG", {
                      minimumFractionDigits: 2,
                    })}
                  </TableCell>
                  <TableCell className="px-4 py-4 text-center text-sm text-meristem-grey-500 dark:text-dark-200">
                    {format(trade.deliveryDate, "MMM d, yyyy")}
                  </TableCell>
                  <TableCell className="px-4 py-4 text-center">
                    <div className="flex justify-center">
                      <StatusBadge status={trade.status} />
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-4">
                    <button className="text-sm font-medium text-[var(--subsidiary-primary)] transition-colors hover:opacity-80">
                      View
                    </button>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="lg:hidden">
          {trades.map((trade, index) => (
            <motion.div
              key={trade.id}
              variants={transactionRowVariant}
              initial="initial"
              animate="animate"
              custom={index}
              className={cn(
                "flex items-center justify-between px-4 py-4",
                index !== trades.length - 1 &&
                  "border-b border-meristem-grey-150 dark:border-dark-500"
              )}
            >
              <div className="flex items-center gap-3">
                <Checkbox
                  checked={selectedTrades.has(trade.id)}
                  onCheckedChange={() => toggleSelectTrade(trade.id)}
                  className="border-meristem-grey-200 dark:border-dark-400"
                />
                <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-meristem-grey-75 dark:bg-dark-550">
                  <Image
                    src={trade.logo}
                    alt={trade.symbol}
                    width={32}
                    height={32}
                    className="size-8 object-contain"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-meristem-grey-700 dark:text-dark-100">
                    {trade.symbol}
                  </p>
                  <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                    ₦{" "}
                    {trade.orderAmount.toLocaleString("en-NG", {
                      minimumFractionDigits: 2,
                    })}
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <StatusBadge status={trade.status} />
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                  {format(trade.deliveryDate, "MMM d, yyyy")}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {totalPages > 1 && (
        <motion.div variants={contentFadeIn}>
          <Pagination>
            <PaginationContent className="flex-wrap justify-center gap-1">
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage > 1) setCurrentPage(currentPage - 1);
                  }}
                  className={cn(
                    "rounded-lg border border-meristem-grey-150 bg-white text-meristem-grey-500 hover:bg-meristem-grey-75 hover:text-meristem-grey-700 dark:border-dark-400 dark:bg-dark-650 dark:text-dark-200 dark:hover:bg-dark-550",
                    currentPage === 1 && "pointer-events-none opacity-50"
                  )}
                />
              </PaginationItem>

              {getVisiblePages().map((page, idx) =>
                page === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${idx}`}>
                    <PaginationEllipsis className="text-meristem-grey-400 dark:text-dark-200" />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={page}>
                    <PaginationLink
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        setCurrentPage(page);
                      }}
                      isActive={currentPage === page}
                      className={cn(
                        "size-9 rounded-lg border text-sm font-medium",
                        currentPage === page
                          ? "border-[var(--subsidiary-primary)] bg-[var(--subsidiary-primary)] text-white"
                          : "border-transparent bg-transparent text-meristem-grey-500 hover:bg-meristem-grey-75 dark:text-dark-200 dark:hover:bg-dark-550"
                      )}
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
                  }}
                  className={cn(
                    "rounded-lg border border-meristem-grey-150 bg-white text-meristem-grey-500 hover:bg-meristem-grey-75 hover:text-meristem-grey-700 dark:border-dark-400 dark:bg-dark-650 dark:text-dark-200 dark:hover:bg-dark-550",
                    currentPage === totalPages && "pointer-events-none opacity-50"
                  )}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </motion.div>
      )}
    </motion.div>
  );
}

