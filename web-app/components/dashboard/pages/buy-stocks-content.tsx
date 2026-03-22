"use client";

import { useState, useMemo, useRef } from "react";
import { motion } from "motion/react";
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { PageBreadcrumb } from "@/components/dashboard/stock/page-breadcrumb";
import { StockListingCard } from "@/components/dashboard/stock/stock-listing-card";
import {
  stocksData,
  stockCategories,
  type StockCategory,
} from "@/data/stocks-mock-data";
import {
  contentFadeIn,
  staggerChildren,
} from "@/components/dashboard/animation-variants";

const searchSchema = z.object({
  search: z.string().optional(),
});

type SearchFormValues = z.infer<typeof searchSchema>;

type SortOrder = "asc" | "desc";

export function BuyStocksContent() {
  const [selectedCategory, setSelectedCategory] =
    useState<StockCategory>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const { register, watch } = useForm<SearchFormValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: { search: "" },
  });

  const searchValue = watch("search") || "";

  const filteredAndSortedStocks = useMemo(() => {
    let filtered = stocksData;

    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (stock) => stock.category === selectedCategory
      );
    }

    if (searchValue) {
      const searchLower = searchValue.toLowerCase();
      filtered = filtered.filter(
        (stock) =>
          stock.symbol.toLowerCase().includes(searchLower) ||
          stock.name.toLowerCase().includes(searchLower) ||
          stock.fullName.toLowerCase().includes(searchLower)
      );
    }

    return [...filtered].sort((a, b) => {
      const comparison = a.symbol.localeCompare(b.symbol);
      return sortOrder === "asc" ? comparison : -comparison;
    });
  }, [selectedCategory, searchValue, sortOrder]);

  const toggleSortOrder = () => {
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const scrollCategories = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 150;
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <motion.div
      className="w-full max-w-[838px] space-y-4 sm:space-y-6 xl:mx-auto xl:max-w-[900px] 2xl:max-w-[1100px]"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBreadcrumb items={[{ label: "Buy Stocks" }]} />
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-meristem-grey-300 sm:size-5 dark:text-dark-200" />
          <Input
            placeholder="Search Company, Stocks..."
            className="h-10 rounded-xl border border-dark-150/50 bg-white pl-9 pr-10 text-sm text-meristem-grey-500 placeholder:text-meristem-grey-300 sm:h-12 sm:pl-10 sm:pr-12 dark:border-dark-500 dark:bg-dark-700 dark:text-dark-100 dark:placeholder:text-dark-200"
            {...register("search")}
          />
          <button className="absolute right-3 top-1/2 -translate-y-1/2 text-meristem-grey-400 transition-colors hover:text-meristem-grey-600 dark:text-dark-200 dark:hover:text-dark-100">
            <SlidersHorizontal className="size-4 sm:size-5" />
          </button>
        </div>
      </motion.div>

      <motion.div variants={contentFadeIn} className="relative">
        <div className="flex items-center gap-2">
          <button
            onClick={() => scrollCategories("left")}
            className="hidden shrink-0 rounded-full p-1 text-meristem-grey-400 transition-colors hover:bg-meristem-grey-150 hover:text-meristem-grey-600 sm:flex dark:text-dark-200 dark:hover:bg-dark-500 dark:hover:text-dark-100"
          >
            <ChevronLeft className="size-5" />
          </button>

          <div
            ref={scrollContainerRef}
            className="scrollbar-hide flex flex-1 items-center gap-2 overflow-x-auto"
          >
            {stockCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-[10px] font-medium transition-all sm:px-4 sm:py-2 sm:text-xs",
                  selectedCategory === category.id
                    ? "bg-[var(--subsidiary-primary)] text-white"
                    : "bg-meristem-grey-150 text-meristem-grey-500 hover:bg-meristem-grey-200 dark:bg-dark-500 dark:text-dark-100 dark:hover:bg-dark-400"
                )}
              >
                {category.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => scrollCategories("right")}
            className="shrink-0 rounded-full bg-meristem-grey-150 p-1 text-meristem-grey-400 transition-colors hover:bg-meristem-grey-200 hover:text-meristem-grey-600 dark:bg-dark-500 dark:text-dark-200 dark:hover:bg-dark-400 dark:hover:text-dark-100"
          >
            <ChevronRight className="size-4 sm:size-5" />
          </button>
        </div>
      </motion.div>

      <motion.div
        variants={contentFadeIn}
        className="flex items-center justify-between"
      >
        <p className="text-xs text-meristem-grey-500 sm:text-sm dark:text-dark-100">
          {filteredAndSortedStocks.length} Companies
        </p>
        <button
          onClick={toggleSortOrder}
          className="flex items-center gap-1 text-xs text-meristem-grey-500 transition-colors hover:text-[var(--subsidiary-primary)] sm:text-sm dark:text-dark-100 dark:hover:text-[var(--subsidiary-primary)]"
        >
          {sortOrder === "asc" ? "A to Z" : "Z to A"}
          <ArrowUpDown className="size-3 sm:size-4" />
        </button>
      </motion.div>

      <motion.div
        variants={contentFadeIn}
        className="grid grid-cols-1 gap-2 sm:gap-3 md:grid-cols-2"
      >
        {filteredAndSortedStocks.map((stock, index) => (
          <motion.div
            key={stock.symbol}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.02 }}
          >
            <StockListingCard stock={stock} />
          </motion.div>
        ))}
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
