"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ChartDataByPeriod, PortfolioData, TimePeriod } from "./types";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Area, AreaChart, XAxis, YAxis, CartesianGrid } from "recharts";
import { Eye, EyeOff } from "lucide-react";

const TIME_PERIODS: { label: string; value: TimePeriod }[] = [
  { label: "1 Day", value: "1D" },
  { label: "1 Week", value: "1W" },
  { label: "1 Month", value: "1M" },
  { label: "6 Months", value: "6M" },
  { label: "1 Year", value: "1Y" },
  { label: "5 Years", value: "5Y" },
  { label: "All", value: "All" },
];

const CHART_BOX_SHADOW =
  "0px 0px 0px 0px #00000003, 0px 12.73px 26.73px 0px #00000003, 0px 48.38px 48.38px 0px #00000003, 0px 109.48px 66.2px 0px #00000003, 0px 194.77px 77.65px 0px #00000000, 0px 304.25px 85.29px 0px #00000000";

interface PortfolioChartProps {
  chartData: ChartDataByPeriod;
  portfolioData: PortfolioData;
  defaultPeriod?: TimePeriod;
  className?: string;
}

export function PortfolioChart({
  chartData,
  portfolioData,
  defaultPeriod = "1W",
  className,
}: PortfolioChartProps) {
  const [selectedPeriod, setSelectedPeriod] =
    useState<TimePeriod>(defaultPeriod);
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);

  const currentData = chartData[selectedPeriod] || [];

  const chartConfig = {
    value: {
      label: "Portfolio Value",
      color: "var(--subsidiary-primary)",
    },
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
    })
      .format(value)
      .replace("NGN", "₦");
  };

  return (
    <div
      className={cn(
        "rounded-2xl border border-meristem-grey-150 bg-white p-5 dark:border-dark-500 dark:bg-dark-700",
        className
      )}
      style={{
        boxShadow: CHART_BOX_SHADOW,
      }}
    >
      <div className="flex flex-col gap-4 xs:flex-row xs:flex-wrap xs:items-start xs:justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
            Portfolio Balance
          </p>
          <div className="mt-1 flex items-center gap-2">
            <h2 className="text-xl font-bold text-meristem-grey-600 dark:text-dark-100 xxs:text-2xl lg:text-3xl">
              {isBalanceVisible
                ? formatCurrency(portfolioData.totalBalance)
                : "₦ ••••••••"}
            </h2>
            <button
              onClick={() => setIsBalanceVisible(!isBalanceVisible)}
              className="rounded-full p-1 text-meristem-grey-400 transition-colors hover:bg-meristem-grey-100 hover:text-meristem-grey-600 dark:hover:bg-meristem-grey-800"
            >
              {isBalanceVisible ? (
                <Eye className="size-5" />
              ) : (
                <EyeOff className="size-5" />
              )}
            </button>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[10px] text-meristem-grey-500 dark:text-dark-200 xxs:text-sm">
              Your profit is{" "}
              <span className="font-medium text-msbl-green-300 dark:text-dark-green-100">
                {formatCurrency(portfolioData.profit)}
              </span>
            </span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[8px] font-medium",
                portfolioData.profitPercent >= 0
                  ? "bg-msbl-green-100 text-msbl-green-300 dark:bg-dark-550 dark:text-dark-green-100"
                  : "bg-error-50 text-error dark:bg-dark-550 dark:text-error"
              )}
            >
              {portfolioData.profitPercent >= 0 ? "↑" : "↓"}{" "}
              {Math.abs(portfolioData.profitPercent).toFixed(2)}%
            </span>
          </div>
        </div>

        <div className="flex gap-4 text-left xs:gap-6 xs:text-right">
          <div className="border-r border-meristem-grey-150 pr-4 dark:border-dark-400 xs:pr-6">
            <p className="text-[10px] text-meristem-grey-400 dark:text-dark-200 xxs:text-xs">
              Avg. Monthly Growth
            </p>
            <p className="mt-1 text-base font-semibold text-meristem-grey-600 dark:text-dark-100 xxs:text-lg">
              ~{portfolioData.avgMonthlyGrowth.toFixed(2)}%
            </p>
            <p className="text-[10px] text-meristem-grey-400 dark:text-dark-200 xxs:text-xs">
              ~₦{portfolioData.avgMonthlyGrowthAmount}
            </p>
          </div>
          <Link
            href={`/msbl/buy-stocks/${portfolioData.bestProfitStock.symbol}`}
            className="transition-all hover:scale-[1.02]"
          >
            <p className="text-[10px] text-meristem-grey-400 dark:text-dark-200 xxs:text-xs">
              Best Profit Stock
            </p>
            <div className="mt-1 flex items-center gap-2 xs:justify-end">
              {portfolioData.bestProfitStock.logo ? (
                <div className="flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full xxs:size-6">
                  <Image
                    src={portfolioData.bestProfitStock.logo}
                    alt={portfolioData.bestProfitStock.symbol}
                    width={24}
                    height={24}
                    className="size-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex size-5 items-center justify-center rounded-full bg-warning text-[8px] font-bold text-white xxs:size-6 xxs:text-[10px]">
                  {portfolioData.bestProfitStock.symbol.slice(0, 1)}
                </div>
              )}
              <span className="text-sm font-semibold text-meristem-grey-700 dark:text-dark-100 xxs:text-base">
                {portfolioData.bestProfitStock.symbol}
              </span>
            </div>
            <p className="text-[10px] text-meristem-grey-400 dark:text-dark-200 xxs:text-xs">
              {portfolioData.bestProfitStock.name}
            </p>
          </Link>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5 xxs:gap-2">
        {TIME_PERIODS.map((period) => (
          <button
            key={period.value}
            onClick={() => setSelectedPeriod(period.value)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-[10px] font-medium transition-all xxs:px-3 xxs:py-1.5",
              selectedPeriod === period.value
                ? "border-transparent bg-msbl-green-400 text-meristem-grey-350 dark:bg-dark-green-100 dark:text-dark-100"
                : "border-meristem-grey-150 bg-transparent text-meristem-grey-200 hover:bg-meristem-grey-50 dark:border-dark-400 dark:text-dark-200 dark:hover:bg-meristem-grey-800"
            )}
          >
            {period.label}
          </button>
        ))}
      </div>

      <div className="mt-4 h-[180px] xxs:h-[200px] lg:h-[240px]">
        <ChartContainer config={chartConfig} className="h-full w-full">
          <AreaChart
            data={currentData}
            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient
                id="portfolioGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="var(--subsidiary-primary)"
                  stopOpacity={0.3}
                />
                <stop
                  offset="100%"
                  stopColor="var(--subsidiary-primary)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              horizontal={true}
              vertical={false}
              stroke="var(--border)"
            />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              tickMargin={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              tickMargin={8}
              tickFormatter={(value) => `₦${(value / 1000).toFixed(0)}k`}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) => formatCurrency(Number(value))}
                />
              }
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="var(--subsidiary-primary)"
              strokeWidth={2}
              fill="url(#portfolioGradient)"
              dot={false}
              activeDot={{
                r: 6,
                fill: "var(--subsidiary-primary)",
                stroke: "#fff",
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ChartContainer>
      </div>
    </div>
  );
}
