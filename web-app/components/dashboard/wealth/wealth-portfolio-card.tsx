"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { Eye, EyeOff, ChevronDown } from "lucide-react";
import { useState } from "react";
import { useTheme } from "next-themes";
import { formatNumber } from "@/lib/utils";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Area, AreaChart, XAxis, YAxis, CartesianGrid } from "recharts";

type TimePeriod = "7D" | "1M" | "3M" | "6M" | "1Y" | "All";

interface ChartDataPoint {
  date: string;
  value: number;
}

type ChartDataByPeriod = Partial<Record<TimePeriod, ChartDataPoint[]>>;

const TIME_PERIODS: { label: string; value: TimePeriod }[] = [
  { label: "Last 7 days", value: "7D" },
  { label: "1 Month", value: "1M" },
  { label: "3 Months", value: "3M" },
  { label: "6 Months", value: "6M" },
  { label: "1 Year", value: "1Y" },
  { label: "All", value: "All" },
];

interface CurrencyOption {
  code: string;
  flag: string;
  label: string;
}

const CURRENCY_OPTIONS: CurrencyOption[] = [
  { code: "NGN", flag: "/svgs/nigeria-flag-icon.svg", label: "NGN" },
  { code: "USD", flag: "/svgs/usa-flag-icon.svg", label: "USD" },
  { code: "GBP", flag: "/svgs/britain-flag-icon.svg", label: "GBP" },
];

interface WealthPortfolioCardProps {
  portfolioBalance: string;
  profit: number;
  profitPercentage: number;
  currency?: string;
  isVisible?: boolean;
  onToggleVisibility?: () => void;
  valueChange?: string;
  chartData?: ChartDataByPeriod;
  defaultPeriod?: TimePeriod;
}

export function WealthPortfolioCard({
  portfolioBalance,
  profit,
  profitPercentage,
  currency = "NGN",
  isVisible = true,
  onToggleVisibility,
  valueChange,
  chartData,
  defaultPeriod = "7D",
}: WealthPortfolioCardProps) {
  const { theme } = useTheme();
  const [showBalance, setShowBalance] = useState(isVisible);
  const [selectedCurrency, setSelectedCurrency] = useState(currency);
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>(defaultPeriod);
  const [showPeriodDropdown, setShowPeriodDropdown] = useState(false);
  const isProfitPositive = profitPercentage > 0;

  const currentChartData = chartData?.[selectedPeriod] || [];
  const selectedPeriodLabel =
    TIME_PERIODS.find((p) => p.value === selectedPeriod)?.label || "Last 7 days";

  const chartConfig = {
    value: {
      label: "Portfolio Value",
      color: "#28b67a",
    },
  };

  const formatChartCurrency = (value: number) => {
    if (value >= 1000) {
      return `${(value / 1000).toFixed(0)}K`;
    }
    return `${value}`;
  };

  return (
    <motion.div
      className="relative overflow-hidden rounded-xl border-2 border-meristem-grey-350 bg-white pb-4 dark:border-dark-500 dark:bg-dark-700"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Content */}
      <div className="flex flex-col p-5 pb-0 lg:p-6 lg:pb-0">
        {/* Header: Portfolio Balance + Currency Tabs */}
        <div className="mb-4 flex items-center justify-between">
          <p className="text-xs font-normal text-meristem-grey-400 dark:text-dark-200">
            Portfolio Balance
          </p>
          <div className="flex items-center gap-1 lg:gap-1.5">
            {CURRENCY_OPTIONS.map((opt) => {
              const isDisabled = opt.code === "USD" || opt.code === "GBP";
              return (
              <div key={opt.code} className="group relative">
              <button
                onClick={() => !isDisabled && setSelectedCurrency(opt.code)}
                disabled={isDisabled}
                className={`flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-medium transition-all lg:gap-1 lg:px-2.5 lg:py-1 lg:text-xs ${
                  isDisabled
                    ? "cursor-not-allowed opacity-40 border border-meristem-grey-150 text-meristem-grey-400 dark:border-dark-300 dark:text-dark-200"
                    : selectedCurrency === opt.code
                    ? "bg-meristem-grey-75 border border-meristem-grey-200 text-meristem-grey-400 dark:bg-dark-400 dark:border-dark-300 dark:text-dark-200"
                    : "bg-transparent border border-meristem-grey-150  text-meristem-grey-400 hover:bg-meristem-grey-150 dark:bg-dark-400 dark:text-dark-200"
                }`}
              >
                <Image
                  src={opt.flag}
                  alt={opt.code}
                  width={14}
                  height={14}
                  className="h-3 w-3 rounded-full lg:h-3.5 lg:w-3.5"
                />
                {opt.label}
              </button>
              {isDisabled && (
                <span className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-meristem-grey-600 px-2 py-0.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100 dark:bg-dark-300">
                  Coming Soon
                </span>
              )}
              </div>
              );
            })}
          </div>
        </div>

        {/* Balance */}
        <div className="mb-1 flex items-center gap-2">
          {/* <Image
            src={theme === "dark" ? "/images/naira-icon-dark-mode.svg" : "/images/naira-icon.svg"}
            alt="Naira"
            width={28}
            height={28}
            className="h-7 w-7"
            suppressHydrationWarning
          /> */}
          <h2 className="text-2xl font-semibold tracking-tight text-meristem-grey-600 dark:text-dark-100 lg:text-4xl">
            <span className="mr-1">₦</span>{showBalance ? portfolioBalance : "••••••••••"}
          </h2>
          <button
            onClick={() => {
              setShowBalance(!showBalance);
              onToggleVisibility?.();
            }}
            className="ml-1 rounded-full p-1 text-meristem-grey-400 transition-colors hover:bg-meristem-grey-100 dark:hover:bg-dark-400"
          >
            {showBalance ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          {showBalance ? (
            <div className="flex items-center gap-2">
              {isProfitPositive ? (
                <span className="flex items-center gap-1 text-xs font-normal text-msbl-green-750">
                  <Image src="/svgs/up-vector.svg" alt="up" width={12} height={8} />
                  {valueChange || `+₦${formatNumber(profit)}`}
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs font-normal text-error">
                  <Image src="/svgs/down-vector.svg" alt="down" width={12} height={8} className="rotate-180" />
                  {valueChange || `-₦${formatNumber(Math.abs(profit))}`}
                </span>
              )}
            </div>
          ) : (
            <span className="text-xs text-meristem-grey-400">•••••</span>
          )}

          {/* Period Dropdown */}
          {chartData && (
            <div className="relative">
              <button
                onClick={() => setShowPeriodDropdown(!showPeriodDropdown)}
                className="flex items-center gap-1 rounded border border-meristem-grey-150 px-3 py-1.5 text-xs font-medium text-meristem-grey-500 bg-meristem-grey-75 transition-colors hover:bg-meristem-grey-75 dark:border-dark-400 dark:text-dark-200 dark:hover:bg-dark-400"
              >
                {selectedPeriodLabel}
                <ChevronDown className="h-3 w-3" />
              </button>
              {showPeriodDropdown && (
                <div className="absolute right-0 top-full z-20 mt-1 w-36 rounded border border-meristem-grey-150 bg-white py-1 shadow-lg dark:border-dark-400 dark:bg-dark-700">
                  {TIME_PERIODS.map((period) => (
                    <button
                      key={period.value}
                      onClick={() => {
                        setSelectedPeriod(period.value);
                        setShowPeriodDropdown(false);
                      }}
                      className={`w-full px-3 py-1.5 text-left text-xs transition-colors ${
                        selectedPeriod === period.value
                          ? "bg-msbl-green-50 font-semibold text-msbl-green-300 dark:bg-dark-400"
                          : "text-meristem-grey-500 hover:bg-meristem-grey-75 dark:text-dark-200 dark:hover:bg-dark-400"
                      }`}
                    >
                      {period.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Chart */}
        {chartData && currentChartData.length > 0 && (
          <div className="h-[180px] w-full lg:h-[220px]">
            <ChartContainer config={chartConfig} className="h-full w-full">
              <AreaChart
                data={currentChartData}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="wealthPortfolioGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#28b67a" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#28b67a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={true}
                  vertical={false}
                  stroke={theme === "dark" ? "rgba(255,255,255,0.06)" : "#f0f0f0"}
                />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: theme === "dark" ? "#9e9e9e" : "#acb1b7" }}
                  tickMargin={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: theme === "dark" ? "#9e9e9e" : "#acb1b7" }}
                  tickMargin={4}
                  tickFormatter={formatChartCurrency}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) =>
                        `$${Number(value).toLocaleString("en-US", {
                          minimumFractionDigits: 0,
                        })}`
                      }
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#28b67a"
                  strokeWidth={2}
                  fill="url(#wealthPortfolioGradient)"
                  dot={false}
                  activeDot={{
                    r: 5,
                    fill: "#28b67a",
                    stroke: "#fff",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ChartContainer>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export type { ChartDataByPeriod as WealthChartDataByPeriod, ChartDataPoint as WealthChartDataPoint, TimePeriod as WealthTimePeriod };
