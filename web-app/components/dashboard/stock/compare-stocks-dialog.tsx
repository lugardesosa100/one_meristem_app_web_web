"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { Search, Star } from "lucide-react";
import { Area, AreaChart, XAxis, CartesianGrid, YAxis } from "recharts";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { stocksData, type StockListing } from "@/data/stocks-mock-data";
import {
  getStockDetails,
  type StockTimePeriod,
} from "@/data/stock-details-mock-data";

const timePeriods: { id: StockTimePeriod; label: string }[] = [
  { id: "1D", label: "1 Day" },
  { id: "1W", label: "1 Week" },
  { id: "1M", label: "1 Month" },
  { id: "6M", label: "6 Months" },
  { id: "1Y", label: "1 Year" },
  { id: "5Y", label: "5 Years" },
  { id: "All", label: "All" },
];

const periodDisplayLabels: Record<StockTimePeriod, string> = {
  "1D": "Past day",
  "1W": "Past week",
  "1M": "Past month",
  "6M": "Past 6 months",
  "1Y": "Past year",
  "5Y": "Past 5 years",
  All: "All time",
};

const chartConfig = {
  price: {
    label: "Price",
    theme: {
      light: "#28b67a",
      dark: "#28b67a",
    },
  },
} satisfies ChartConfig;

interface CompareStocksDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialSymbol: string;
}

export function CompareStocksDialog({
  open,
  onOpenChange,
  initialSymbol,
}: CompareStocksDialogProps) {
  const [stock1Symbol, setStock1Symbol] = useState(initialSymbol);
  const [stock2Symbol, setStock2Symbol] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<StockTimePeriod>("1W");
  const [searchQuery, setSearchQuery] = useState("");
  const [showStockPicker, setShowStockPicker] = useState<1 | 2 | null>(null);

  const stock1 = useMemo(
    () => stocksData.find((s) => s.symbol === stock1Symbol),
    [stock1Symbol]
  );

  const stock2 = useMemo(
    () =>
      stock2Symbol ? stocksData.find((s) => s.symbol === stock2Symbol) : null,
    [stock2Symbol]
  );

  const stock1Details = useMemo(
    () => getStockDetails(stock1Symbol),
    [stock1Symbol]
  );
  const stock2Details = useMemo(
    () => (stock2Symbol ? getStockDetails(stock2Symbol) : null),
    [stock2Symbol]
  );

  const filteredStocks = useMemo(() => {
    if (!searchQuery.trim()) return stocksData.slice(0, 10);
    const query = searchQuery.toLowerCase();
    return stocksData
      .filter(
        (s) =>
          s.symbol.toLowerCase().includes(query) ||
          s.fullName.toLowerCase().includes(query)
      )
      .slice(0, 10);
  }, [searchQuery]);

  const handleSelectStock = (symbol: string) => {
    if (showStockPicker === 1) {
      setStock1Symbol(symbol);
    } else if (showStockPicker === 2) {
      setStock2Symbol(symbol);
    }
    setShowStockPicker(null);
    setSearchQuery("");
  };

  const getChartData = (symbol: string) => {
    const details = getStockDetails(symbol);
    return details?.chartData[selectedPeriod] ?? [];
  };

  const getChangePercent = (
    stock: StockListing | null | undefined,
    symbol: string
  ) => {
    if (!stock) return 0;
    const chartData = getChartData(symbol);
    if (chartData.length < 2) return stock.changePercent;
    const firstPrice = chartData[0].price;
    const lastPrice = chartData[chartData.length - 1].price;
    return ((lastPrice - firstPrice) / firstPrice) * 100;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-full !max-w-[900px] overflow-y-auto bg-white p-0 dark:bg-dark-700">
        <DialogHeader className="border-b border-meristem-grey-150 p-6 pb-4 dark:border-dark-500">
          <DialogTitle className="text-lg font-semibold text-meristem-grey-700 dark:text-dark-100">
            Compare Stocks
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 p-6 pt-4">
          <div className="flex items-center gap-3">
            <StockSelector
              label="Stock 1"
              stock={stock1}
              onClick={() => setShowStockPicker(1)}
              isActive={showStockPicker === 1}
            />
            <StockSelector
              label="Stock 2"
              stock={stock2}
              onClick={() => setShowStockPicker(2)}
              isActive={showStockPicker === 2}
              placeholder="Select stock"
            />
            <button
              onClick={() => setShowStockPicker(showStockPicker ? null : 2)}
              className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-meristem-grey-100 transition-colors hover:bg-meristem-grey-150 dark:bg-dark-550 dark:hover:bg-dark-500"
            >
              <Search className="size-5 text-meristem-grey-500 dark:text-dark-200" />
            </button>
          </div>

          {showStockPicker && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-meristem-grey-150 bg-white p-4 dark:border-dark-500 dark:bg-dark-650"
            >
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-meristem-grey-400 dark:text-dark-200" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search stocks..."
                  className="h-10 pl-9 text-sm dark:bg-dark-700"
                  autoFocus
                />
              </div>
              <div className="max-h-[200px] space-y-1 overflow-y-auto">
                {filteredStocks.map((s) => (
                  <button
                    key={s.symbol}
                    onClick={() => handleSelectStock(s.symbol)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg p-2 transition-colors hover:bg-meristem-grey-75 dark:hover:bg-dark-500",
                      (s.symbol === stock1Symbol ||
                        s.symbol === stock2Symbol) &&
                        "bg-meristem-grey-75 dark:bg-dark-500"
                    )}
                  >
                    <div className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-white dark:bg-dark-550">
                      <Image
                        src={s.logo}
                        alt={s.symbol}
                        width={32}
                        height={32}
                        className="size-6 object-contain"
                      />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold text-meristem-grey-800 dark:text-dark-100">
                        {s.symbol}
                      </p>
                      <p className="text-xs text-meristem-grey-500 dark:text-dark-200">
                        {s.fullName}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-meristem-grey-800 dark:text-dark-100">
                      ₦
                      {s.price.toLocaleString("en-NG", {
                        minimumFractionDigits: 2,
                      })}
                    </p>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          <div>
            <h3 className="mb-3 text-sm font-semibold text-meristem-grey-800 dark:text-dark-100">
              Overview
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {stock1 && (
                <OverviewCard
                  stock={stock1}
                  changePercent={getChangePercent(stock1, stock1Symbol)}
                />
              )}
              {stock2 && (
                <OverviewCard
                  stock={stock2}
                  changePercent={getChangePercent(stock2, stock2Symbol!)}
                />
              )}
              {!stock2 && (
                <button
                  onClick={() => setShowStockPicker(2)}
                  className="flex h-[72px] items-center justify-center rounded-xl border border-meristem-grey-150 bg-meristem-grey-50 text-sm text-meristem-grey-500 transition-colors hover:bg-meristem-grey-100 hover:text-meristem-grey-700 dark:border-dark-500 dark:bg-dark-650 dark:text-dark-200 dark:hover:bg-dark-550"
                >
                  + Select second stock
                </button>
              )}
            </div>
          </div>

          <div>
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-sm font-semibold text-meristem-grey-800 dark:text-dark-100">
                Price Comparison
              </h3>
              <div className="scrollbar-hide flex items-center gap-1.5 overflow-x-auto">
                {timePeriods.map((period) => (
                  <button
                    key={period.id}
                    onClick={() => setSelectedPeriod(period.id)}
                    className={cn(
                      "shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-medium transition-all sm:px-3 sm:py-1.5 sm:text-xs",
                      selectedPeriod === period.id
                        ? "border-transparent bg-msbl-green-400 text-white dark:bg-dark-green-100 dark:text-dark-100"
                        : "border-meristem-grey-200 bg-transparent text-meristem-grey-600 hover:bg-meristem-grey-100 hover:text-meristem-grey-800 dark:border-dark-400 dark:text-dark-200 dark:hover:bg-dark-550"
                    )}
                  >
                    {period.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {stock1 && stock1Details && (
                <ComparisonChartCard
                  stock={stock1}
                  chartData={getChartData(stock1Symbol)}
                  changePercent={getChangePercent(stock1, stock1Symbol)}
                  selectedPeriod={selectedPeriod}
                />
              )}
              {stock2 && stock2Details && (
                <ComparisonChartCard
                  stock={stock2}
                  chartData={getChartData(stock2Symbol!)}
                  changePercent={getChangePercent(stock2, stock2Symbol!)}
                  selectedPeriod={selectedPeriod}
                  isSecondary
                />
              )}
              {!stock2 && (
                <button
                  onClick={() => setShowStockPicker(2)}
                  className="flex h-[280px] items-center justify-center rounded-xl border border-meristem-grey-150 bg-meristem-grey-50 text-sm text-meristem-grey-500 transition-colors hover:bg-meristem-grey-100 hover:text-meristem-grey-700 dark:border-dark-500 dark:bg-dark-650 dark:text-dark-200 dark:hover:bg-dark-550"
                >
                  + Select stock to compare
                </button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function StockSelector({
  label,
  stock,
  onClick,
  isActive,
  placeholder,
}: {
  label: string;
  stock: StockListing | null | undefined;
  onClick: () => void;
  isActive: boolean;
  placeholder?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-1 items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors",
        isActive
          ? "border-[var(--subsidiary-primary)] bg-[var(--subsidiary-primary)]/5"
          : "border-meristem-grey-150 bg-white hover:bg-meristem-grey-50 dark:border-dark-500 dark:bg-dark-650 dark:hover:bg-dark-550"
      )}
    >
      <div className="flex flex-col">
        <span className="text-[10px] text-meristem-grey-500 dark:text-dark-200">
          {label}
        </span>
        <span className="text-sm font-semibold text-meristem-grey-800 dark:text-dark-100">
          {stock?.symbol || placeholder || "Select"}
        </span>
      </div>
    </button>
  );
}

function OverviewCard({
  stock,
  changePercent,
}: {
  stock: StockListing;
  changePercent: number;
}) {
  const isPositive = changePercent > 0;
  const isNeutral = changePercent === 0;
  const sparklineData = stock.sparklineData.map((value, index) => ({
    index,
    value,
  }));

  return (
    <div className="flex items-center gap-3 rounded-xl border border-meristem-grey-150 bg-white p-3 dark:border-dark-500 dark:bg-dark-650">
      <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-75 dark:bg-dark-500">
        <Image
          src={stock.logo}
          alt={stock.symbol}
          width={40}
          height={40}
          className="size-8 object-contain"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="text-xs font-bold text-meristem-grey-800 dark:text-dark-100">
          {stock.symbol}
        </p>
        <p className="truncate text-[10px] text-meristem-grey-500 dark:text-dark-200">
          {stock.fullName}
        </p>
      </div>
      <div className="h-8 w-14 shrink-0">
        <ChartContainer config={chartConfig} className="h-full w-full">
          <AreaChart data={sparklineData}>
            <defs>
              <linearGradient
                id={`overview-gradient-${stock.symbol}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={
                    isPositive ? "#28b67a" : isNeutral ? "#868D96" : "#ff0000"
                  }
                  stopOpacity={0.3}
                />
                <stop
                  offset="100%"
                  stopColor={
                    isPositive ? "#28b67a" : isNeutral ? "#868D96" : "#ff0000"
                  }
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="value"
              stroke={
                isPositive ? "#28b67a" : isNeutral ? "#868D96" : "#ff0000"
              }
              strokeWidth={1.5}
              fill={`url(#overview-gradient-${stock.symbol})`}
            />
          </AreaChart>
        </ChartContainer>
      </div>
      <div className="flex shrink-0 flex-col items-end">
        <p className="text-xs font-bold text-meristem-grey-800 dark:text-dark-100">
          ₦{stock.price.toLocaleString("en-NG", { minimumFractionDigits: 2 })}
        </p>
        <p
          className={cn(
            "text-[10px]",
            isPositive
              ? "text-msbl-green-300"
              : isNeutral
              ? "text-meristem-grey-400 dark:text-dark-200"
              : "text-error"
          )}
        >
          {isPositive ? "▲" : isNeutral ? "" : "▼"} {changePercent.toFixed(2)}%
        </p>
      </div>
    </div>
  );
}

function ComparisonChartCard({
  stock,
  chartData,
  changePercent,
  selectedPeriod,
  isSecondary,
}: {
  stock: StockListing;
  chartData: { date: string; price: number }[];
  changePercent: number;
  selectedPeriod: StockTimePeriod;
  isSecondary?: boolean;
}) {
  const isPositive = changePercent > 0;
  const [isFavorite, setIsFavorite] = useState(false);
  const chartColor = isPositive ? "#28b67a" : "#ff0000";
  const gradientId = `comparison-gradient-${stock.symbol}-${
    isSecondary ? "secondary" : "primary"
  }`;

  return (
    <div className="rounded-xl border border-meristem-grey-150 bg-white p-4 dark:border-dark-500 dark:bg-dark-650">
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-75 dark:bg-dark-500">
            <Image
              src={stock.logo}
              alt={stock.symbol}
              width={32}
              height={32}
              className="size-6 object-contain"
            />
          </div>
          <p className="text-xs text-meristem-grey-600 dark:text-dark-200">
            {stock.fullName}
          </p>
        </div>
        <button
          onClick={() => setIsFavorite(!isFavorite)}
          className="text-meristem-grey-300 transition-colors hover:text-[var(--subsidiary-primary)] dark:text-dark-300"
        >
          <Star
            className={cn(
              "size-4",
              isFavorite &&
                "fill-[var(--subsidiary-primary)] text-[var(--subsidiary-primary)]"
            )}
          />
        </button>
      </div>

      <div className="mb-3">
        <p className="text-xl font-bold text-meristem-grey-800 dark:text-dark-100">
          ₦{stock.price.toLocaleString("en-NG", { minimumFractionDigits: 2 })}
        </p>
        <p
          className={cn(
            "text-xs",
            isPositive ? "text-msbl-green-300" : "text-error"
          )}
        >
          {isPositive ? "▲" : "▼"} +₦
          {Math.abs((stock.price * changePercent) / 100).toFixed(2)} (
          {isPositive ? "+" : ""}
          {changePercent.toFixed(2)}%) • {periodDisplayLabels[selectedPeriod]}
        </p>
      </div>

      <div className="h-[160px] w-full">
        <ChartContainer config={chartConfig} className="h-full w-full">
          <AreaChart
            data={chartData}
            margin={{ top: 5, right: 5, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartColor} stopOpacity={0.3} />
                <stop offset="100%" stopColor={chartColor} stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="currentColor"
              className="text-meristem-grey-200 dark:text-dark-500"
              horizontal={true}
              vertical={false}
            />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 9 }}
              className="text-meristem-grey-400 dark:text-dark-200"
            />
            <YAxis hide domain={["dataMin - 2", "dataMax + 2"]} />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => value}
                  formatter={(value) => (
                    <span className="font-medium text-meristem-grey-700 dark:text-white">
                      ₦{Number(value).toFixed(2)}
                    </span>
                  )}
                />
              }
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke={chartColor}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
            />
          </AreaChart>
        </ChartContainer>
      </div>
    </div>
  );
}
