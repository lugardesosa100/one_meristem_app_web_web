"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { Search, ChevronRight } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, XAxis, YAxis, CartesianGrid } from "recharts";
import { cn } from "@/lib/utils";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { PageBreadcrumb } from "@/components/dashboard/stock/page-breadcrumb";
import { TabRow } from "@/components/dashboard/stock/tab-row";
import { ChooseStockSheet } from "@/components/dashboard/stock/choose-stock-sheet";
import { stocksData, type StockListing } from "@/data/stocks-mock-data";
import { getStockDetails, type StockTimePeriod } from "@/data/stock-details-mock-data";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";

const timePeriods: { id: StockTimePeriod; label: string }[] = [
  { id: "1D", label: "Today" },
  { id: "1W", label: "1W" },
  { id: "1M", label: "1M" },
  { id: "1Y", label: "1Y" },
  { id: "All", label: "All" },
];

const CHART_METRICS = [
  { id: "price", label: "Price" },
  { id: "volume", label: "Volume" },
] as const;
type ChartMetric = (typeof CHART_METRICS)[number]["id"];

const STOCK1_COLOR = "#28b67a";
const STOCK2_COLOR = "#0351D7";

function formatMarketCap(value: number): string {
  if (value >= 1e12) return `₦${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `₦${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `₦${(value / 1e6).toFixed(2)}M`;
  return `₦${value.toFixed(2)}`;
}

function seededVolume(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return Math.abs(x - Math.floor(x));
}

const chartConfig = {
  stock1: { label: "Stock 1", theme: { light: STOCK1_COLOR, dark: STOCK1_COLOR } },
  stock2: { label: "Stock 2", theme: { light: STOCK2_COLOR, dark: STOCK2_COLOR } },
} satisfies ChartConfig;

interface CompareStocksContentProps {
  symbol: string;
}

export function CompareStocksContent({ symbol }: CompareStocksContentProps) {
  const [stock2Symbol, setStock2Symbol] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<StockTimePeriod>("1Y");
  const [chartMetric, setChartMetric] = useState<ChartMetric>("price");
  const [showChooseStock, setShowChooseStock] = useState(false);

  const stock1 = useMemo(() => stocksData.find((s) => s.symbol === symbol), [symbol]);
  const stock1Details = useMemo(() => getStockDetails(symbol), [symbol]);

  const stock2 = useMemo(
    () => (stock2Symbol ? stocksData.find((s) => s.symbol === stock2Symbol) : null),
    [stock2Symbol]
  );
  const stock2Details = useMemo(
    () => (stock2Symbol ? getStockDetails(stock2Symbol) : null),
    [stock2Symbol]
  );

  const chartData = useMemo(() => {
    const data1 = stock1Details?.chartData[selectedPeriod] ?? [];
    const data2 = stock2Details?.chartData[selectedPeriod] ?? [];
    return data1.map((point, index) => {
      let seed = index + 1 + Math.round((stock1?.price ?? 1) * 13);
      const volume1 = Math.floor(seededVolume(seed) * 5_000_000) + 500_000;
      seed = index + 1 + Math.round((stock2?.price ?? 1) * 29);
      const volume2 = data2[index] ? Math.floor(seededVolume(seed) * 5_000_000) + 500_000 : undefined;
      return {
        date: point.date,
        stock1: point.price,
        stock2: data2[index]?.price,
        volume1,
        volume2,
      };
    });
  }, [stock1Details, stock2Details, selectedPeriod, stock1?.price, stock2?.price]);

  const getChangePercent = (
    stock: StockListing | null | undefined,
    stockSymbol: string
  ) => {
    if (!stock) return 0;
    const details = getStockDetails(stockSymbol);
    const data = details?.chartData[selectedPeriod] ?? [];
    if (data.length < 2) return stock.changePercent;
    const firstPrice = data[0].price;
    const lastPrice = data[data.length - 1].price;
    return ((lastPrice - firstPrice) / firstPrice) * 100;
  };

  const handleSelectStock = (stock: StockListing) => {
    setStock2Symbol(stock.symbol);
  };

  if (!stock1Details || !stock1) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-meristem-grey-400 dark:text-dark-200">Stock not found</p>
      </div>
    );
  }

  const change1 = getChangePercent(stock1, symbol);
  const change2 = stock2 ? getChangePercent(stock2, stock2Symbol!) : 0;

  return (
    <motion.div
      className="w-full space-y-4 sm:space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBreadcrumb
          items={[
            { label: "Stocks List", href: "/msbl/buy-stocks" },
            { label: symbol, href: `/msbl/buy-stocks/${symbol}` },
            { label: "Compare Stocks" },
          ]}
        />
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <h1 className="text-lg font-semibold text-meristem-grey-700 dark:text-white">Compare Stocks</h1>
      </motion.div>

      <motion.div variants={contentFadeIn} className="flex items-center gap-3 sm:gap-6">
        <StockHeaderCard stock={stock1} changePercent={change1} />
        <div className="shrink-0 text-center">
          <p className="text-xs font-semibold text-meristem-grey-500 dark:text-dark-200">VS</p>
          <p className="text-[10px] text-meristem-grey-300 dark:text-dark-300">Today</p>
        </div>
        {stock2 ? (
          <StockHeaderCard stock={stock2} changePercent={change2} />
        ) : (
          <button
            type="button"
            onClick={() => setShowChooseStock(true)}
            className="flex flex-1 items-center justify-between gap-2 rounded-xl border border-dashed border-meristem-grey-200 px-4 py-3 text-sm font-medium text-meristem-grey-500 transition-colors hover:border-[var(--subsidiary-primary)] hover:text-[var(--subsidiary-primary)] dark:border-dark-500 dark:text-dark-200"
          >
            <span className="flex items-center gap-2">
              <Search className="size-4" />
              Choose Stock
            </span>
            <ChevronRight className="size-4" />
          </button>
        )}
      </motion.div>

      <motion.div variants={contentFadeIn} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <TabRow tabs={timePeriods} active={selectedPeriod} onChange={setSelectedPeriod} bordered={false} className="gap-3" />
        <div className="flex shrink-0 items-center gap-1 rounded-lg bg-meristem-grey-120 p-1 dark:bg-dark-600">
          {CHART_METRICS.map((metric) => (
            <button
              key={metric.id}
              type="button"
              onClick={() => setChartMetric(metric.id)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                chartMetric === metric.id
                  ? "bg-white text-meristem-grey-700 shadow-sm dark:bg-dark-500 dark:text-white"
                  : "text-meristem-grey-400 dark:text-dark-200"
              )}
            >
              {metric.label}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <div className="h-[220px] w-full sm:h-[280px]">
          <ChartContainer config={chartConfig} className="h-full w-full">
            {chartMetric === "price" ? (
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="compareStock1Gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={STOCK1_COLOR} stopOpacity={0.25} />
                    <stop offset="100%" stopColor={STOCK1_COLOR} stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="compareStock2Gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={STOCK2_COLOR} stopOpacity={0.25} />
                    <stop offset="100%" stopColor={STOCK2_COLOR} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="currentColor"
                  className="text-meristem-grey-200 dark:text-dark-500"
                  horizontal
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10 }}
                  className="text-meristem-grey-400 dark:text-dark-200"
                />
                <YAxis hide domain={["dataMin - 5", "dataMax + 5"]} />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(value) => value}
                      formatter={(value, name) => (
                        <span className="font-medium text-meristem-grey-700 dark:text-white">
                          {name === "stock1" ? symbol : stock2Symbol}: ₦{Number(value).toFixed(2)}
                        </span>
                      )}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="stock1"
                  stroke={STOCK1_COLOR}
                  strokeWidth={2}
                  fill="url(#compareStock1Gradient)"
                />
                {stock2 && (
                  <Area
                    type="monotone"
                    dataKey="stock2"
                    stroke={STOCK2_COLOR}
                    strokeWidth={2}
                    fill="url(#compareStock2Gradient)"
                  />
                )}
              </AreaChart>
            ) : (
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="currentColor"
                  className="text-meristem-grey-200 dark:text-dark-500"
                  horizontal
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10 }}
                  className="text-meristem-grey-400 dark:text-dark-200"
                />
                <YAxis hide />
                <ChartTooltip content={<ChartTooltipContent labelFormatter={(value) => value} />} />
                <Bar dataKey="volume1" fill={STOCK1_COLOR} radius={[3, 3, 0, 0]} />
                {stock2 && <Bar dataKey="volume2" fill={STOCK2_COLOR} radius={[3, 3, 0, 0]} />}
              </BarChart>
            )}
          </ChartContainer>
        </div>

        <div className="mt-3 flex items-center justify-center gap-4">
          <span className="flex items-center gap-1.5 text-xs text-meristem-grey-500 dark:text-dark-200">
            <span className="size-2 rounded-full" style={{ backgroundColor: STOCK1_COLOR }} />
            {symbol}
          </span>
          {stock2 && (
            <span className="flex items-center gap-1.5 text-xs text-meristem-grey-500 dark:text-dark-200">
              <span className="size-2 rounded-full" style={{ backgroundColor: STOCK2_COLOR }} />
              {stock2Symbol}
            </span>
          )}
        </div>
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <h3 className="text-sm font-medium text-meristem-grey-700 sm:text-base dark:text-white">
          Performance Metrics
        </h3>
        <div className="mt-4">
          <MetricRow
            label="Current Price"
            value1={`₦${stock1.price.toLocaleString("en-NG", { minimumFractionDigits: 2 })}`}
            value2={
              stock2 ? `₦${stock2.price.toLocaleString("en-NG", { minimumFractionDigits: 2 })}` : undefined
            }
          />
          <MetricRow
            label="52-Week Price Range"
            value1={`₦${stock1Details.performanceMetrics.week52Low.toFixed(2)} - ₦${stock1Details.performanceMetrics.week52High.toFixed(2)}`}
            value2={
              stock2Details
                ? `₦${stock2Details.performanceMetrics.week52Low.toFixed(2)} - ₦${stock2Details.performanceMetrics.week52High.toFixed(2)}`
                : undefined
            }
          />
          <MetricRow
            label="Market Capitalisation"
            value1={formatMarketCap(stock1Details.performanceMetrics.marketCap)}
            value2={stock2Details ? formatMarketCap(stock2Details.performanceMetrics.marketCap) : undefined}
          />
          <MetricRow
            label="P/E Ratio (Price-to-Earnings)"
            value1={stock1Details.companyFinancials.peTrailing.toFixed(1)}
            value2={stock2Details ? stock2Details.companyFinancials.peTrailing.toFixed(1) : undefined}
          />
          <MetricRow
            label="EPS (Earnings per Share)"
            value1={stock1Details.companyFinancials.epsTTM.toFixed(2)}
            value2={stock2Details ? stock2Details.companyFinancials.epsTTM.toFixed(2) : undefined}
          />
        </div>
      </motion.div>

      <ChooseStockSheet open={showChooseStock} onOpenChange={setShowChooseStock} onSelect={handleSelectStock} />
    </motion.div>
  );
}

function StockHeaderCard({
  stock,
  changePercent,
}: {
  stock: StockListing;
  changePercent: number;
}) {
  const isPositive = changePercent > 0;
  const changeAmount = (stock.price * Math.abs(changePercent)) / 100;

  return (
    <div className="flex flex-1 items-center gap-3 rounded-xl border border-meristem-grey-150 px-4 py-3 dark:border-dark-500">
      <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-100 sm:size-10 dark:bg-dark-600">
        <Image src={stock.logo} alt={stock.symbol} width={40} height={40} className="size-full object-contain" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-meristem-grey-700 dark:text-white">{stock.symbol}</p>
        <p className="text-sm text-meristem-grey-500 dark:text-dark-100">
          ₦{stock.price.toLocaleString("en-NG", { minimumFractionDigits: 2 })}
        </p>
        <p className={cn("text-xs", isPositive ? "text-msbl-green-300" : "text-error")}>
          {isPositive ? "+" : "-"}₦{changeAmount.toFixed(2)} ({isPositive ? "+" : ""}
          {changePercent.toFixed(2)}%)
        </p>
      </div>
    </div>
  );
}

function MetricRow({
  label,
  value1,
  value2,
}: {
  label: string;
  value1: string;
  value2?: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-meristem-grey-150 py-2.5 last:border-0 dark:border-dark-500">
      <span className="text-xs text-meristem-grey-400 sm:text-sm dark:text-dark-200">{label}</span>
      <span className="flex items-center gap-6">
        <span className="text-xs font-medium text-meristem-grey-700 sm:text-sm dark:text-white">{value1}</span>
        {value2 && (
          <span className="text-xs font-medium text-meristem-grey-700 sm:text-sm dark:text-white">{value2}</span>
        )}
      </span>
    </div>
  );
}
