"use client";

import { useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { motion } from "motion/react";
import { Star, ChevronRight, Info, ArrowLeftRight } from "lucide-react";
import { Area, AreaChart, XAxis, YAxis, CartesianGrid } from "recharts";
import { cn } from "@/lib/utils";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { FormTabs } from "@/components/ui/form-tabs";
import { PageBreadcrumb } from "@/components/dashboard/stock/page-breadcrumb";
import { TradeOrderPanel } from "@/components/dashboard/stock/trade-order-panel";
import { TabRow } from "@/components/dashboard/stock/tab-row";
import { stocksData } from "@/data/stocks-mock-data";
import {
  getStockDetails,
  type StockTimePeriod,
} from "@/data/stock-details-mock-data";
import {
  contentFadeIn,
  staggerChildren,
} from "@/components/dashboard/animation-variants";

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

const DETAIL_TABS = [
  { id: "summary", label: "Summary" },
  { id: "order-book", label: "Order Book" },
  { id: "holdings", label: "My Holdings" },
] as const;
type DetailTab = (typeof DETAIL_TABS)[number]["id"];

const SUB_TABS = [
  { id: "financials", label: "Financials" },
  { id: "about", label: "About" },
  { id: "trading-stats", label: "Trading stats" },
  { id: "news", label: "News" },
  { id: "dividends", label: "Dividends history" },
] as const;
type SubTab = (typeof SUB_TABS)[number]["id"];

const chartConfig = {
  price: {
    label: "Price",
    theme: {
      light: "#28b67a",
      dark: "#28b67a",
    },
  },
} satisfies ChartConfig;

interface StockDetailContentProps {
  symbol: string;
}

const MOCK_OWNED_SHARES = 1500;

function FinancialLine({
  label,
  value,
  info,
}: {
  label: string;
  value: string;
  info?: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-meristem-grey-150 py-2.5 last:border-0 dark:border-dark-500">
      <span className="flex items-center gap-1.5 text-xs text-meristem-grey-400 sm:text-sm dark:text-dark-200">
        {label}
        {info && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className="text-[#00643C] transition-colors hover:text-[#004d2e] dark:text-[#289C6B] dark:hover:text-[#33b37d]"
              >
                <Info className="size-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="max-w-[200px] bg-meristem-grey-700 text-white dark:bg-dark-500">
              <p className="text-xs">{info}</p>
            </TooltipContent>
          </Tooltip>
        )}
      </span>
      <span className="text-xs font-medium text-meristem-grey-700 sm:text-sm dark:text-white">{value}</span>
    </div>
  );
}

export function StockDetailContent({ symbol }: StockDetailContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialOrderType = searchParams.get("action") === "sell" ? "Sell" : "Buy";
  const [selectedPeriod, setSelectedPeriod] = useState<StockTimePeriod>("1W");
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("summary");
  const [activeSubTab, setActiveSubTab] = useState<SubTab>("financials");

  const stock = useMemo(
    () => stocksData.find((s) => s.symbol === symbol),
    [symbol]
  );

  const stockDetails = useMemo(() => getStockDetails(symbol), [symbol]);

  const chartData = useMemo(
    () => stockDetails?.chartData[selectedPeriod] ?? [],
    [stockDetails, selectedPeriod]
  );

  const periodChangePercent = useMemo(() => {
    if (!stockDetails) return 0;
    const defaultPercent =
      stock?.changePercent ?? stockDetails.stats.percentageChange;
    if (chartData.length < 2) return defaultPercent;
    const firstPrice = chartData[0].price;
    const lastPrice = chartData[chartData.length - 1].price;
    return ((lastPrice - firstPrice) / firstPrice) * 100;
  }, [chartData, stock?.changePercent, stockDetails]);

  if (!stockDetails) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-meristem-grey-400 dark:text-dark-200">
          Stock not found
        </p>
      </div>
    );
  }

  const displayPrice = stock?.price ?? stockDetails.stats.closingPrice;
  const displayFullName = stock?.fullName ?? stockDetails.about.split(".")[0];
  const displayLogo = stock?.logo ?? "/images/default-avatar.png";

  const isPositive = periodChangePercent > 0;
  const changeAmount = (displayPrice * Math.abs(periodChangePercent)) / 100;

  const holdingsValue = MOCK_OWNED_SHARES * displayPrice;
  const { companyFinancials, dividendHistory, news } = stockDetails;

  return (
    <motion.div
      className="w-full space-y-4 sm:space-y-6 sm:px-0"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div
        variants={contentFadeIn}
        className="flex items-center justify-between gap-4 border-b border-meristem-grey-150 pb-4 dark:border-dark-500"
      >
        <PageBreadcrumb
          items={[
            { label: "Stocks List", href: "/msbl/buy-stocks" },
            { label: symbol },
          ]}
        />

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-semibold text-meristem-grey-700 dark:text-white">{symbol}</p>
            <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{displayFullName}</p>
          </div>
          <button
            onClick={() => setIsFavorite(!isFavorite)}
            className="rounded-full bg-msbl-green-50 p-2 transition-colors hover:bg-msbl-green-100 dark:bg-dark-550 dark:hover:bg-dark-500"
          >
            <Star
              className={cn(
                "size-5",
                isFavorite
                  ? "fill-[var(--subsidiary-primary)] text-[var(--subsidiary-primary)]"
                  : "text-meristem-grey-300 dark:text-dark-200"
              )}
            />
          </button>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[500px_1fr] lg:gap-0">
        <div className="lg:border-r lg:border-meristem-grey-150 lg:pr-6 dark:lg:border-dark-500">
          <motion.div variants={contentFadeIn}>
            <TradeOrderPanel
              symbol={symbol}
              stockName={displayFullName}
              logo={displayLogo}
              price={displayPrice}
              initialOrderType={initialOrderType}
            />
          </motion.div>
        </div>

        <div className="space-y-6 lg:pl-6">
          <motion.div variants={contentFadeIn}>
            <TabRow tabs={DETAIL_TABS} active={activeTab} onChange={setActiveTab} />
          </motion.div>

          {activeTab === "summary" && (
            <>
              <motion.div variants={contentFadeIn}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-2xl font-semibold text-meristem-grey-500 sm:text-3xl dark:text-dark-100">
                      ₦
                      {displayPrice.toLocaleString("en-NG", {
                        minimumFractionDigits: 2,
                      })}
                    </p>
                    <p
                      className={cn(
                        "mt-1 text-xs sm:text-sm",
                        isPositive ? "text-msbl-green-300" : "text-error"
                      )}
                    >
                      {isPositive ? "▲" : "▼"} {isPositive ? "+" : "-"}₦
                      {changeAmount.toFixed(2)} ({isPositive ? "+" : ""}
                      {periodChangePercent.toFixed(2)}%)
                    </p>
                    <p className="mt-0.5 text-xs text-meristem-grey-500 dark:text-dark-100">
                      {periodDisplayLabels[selectedPeriod]}
                    </p>
                  </div>
                  <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-400 sm:size-14 dark:bg-dark-550">
                    <Image
                      src={displayLogo}
                      alt={symbol}
                      width={56}
                      height={56}
                      className="size-10 object-contain sm:size-12"
                    />
                  </div>
                </div>

                <TabRow
                  tabs={timePeriods}
                  active={selectedPeriod}
                  onChange={setSelectedPeriod}
                  className="mt-4 sm:mt-6"
                />

                <div className="mt-4 h-[200px] w-full sm:mt-6 sm:h-[250px]">
                  <ChartContainer config={chartConfig} className="h-full w-full">
                    <AreaChart
                      data={chartData}
                      margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="stockGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop offset="0%" stopColor="#28b67a" stopOpacity={0.3} />
                          <stop
                            offset="100%"
                            stopColor="#28b67a"
                            stopOpacity={0.05}
                          />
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
                        tick={{ fontSize: 10 }}
                        className="text-meristem-grey-400 dark:text-dark-200"
                      />
                      <YAxis hide domain={["dataMin - 5", "dataMax + 5"]} />
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            labelFormatter={(value) => value}
                            formatter={(value, name, item) => (
                              <div className="flex flex-col gap-0.5">
                                <span className="text-[10px] text-meristem-grey-400 dark:text-dark-200">
                                  {item.payload.time || item.payload.date}
                                </span>
                                <span className="font-medium text-meristem-grey-700 dark:text-white">
                                  ₦{Number(value).toFixed(2)}
                                </span>
                              </div>
                            )}
                          />
                        }
                      />
                      <Area
                        type="monotone"
                        dataKey="price"
                        stroke="#28b67a"
                        strokeWidth={2}
                        fill="url(#stockGradient)"
                      />
                    </AreaChart>
                  </ChartContainer>
                </div>
              </motion.div>

              <motion.div variants={contentFadeIn}>
                <button
                  type="button"
                  onClick={() => router.push(`/msbl/buy-stocks/${symbol}/compare-stocks`)}
                  className="flex w-full items-center justify-between cursor-pointer border px-4 rounded-lg border-meristem-grey-150 py-4 text-sm font-medium text-meristem-grey-700 transition-colors hover:text-[var(--subsidiary-primary)] dark:border-dark-500 dark:text-white"
                >
                  <span className="flex items-center gap-2">
                    <ArrowLeftRight className="size-4 text-black" />
                    Compare Stocks
                  </span>
                  <ChevronRight className="size-4 text-meristem-grey-400 dark:text-dark-200" />
                </button>
              </motion.div>

              <motion.div variants={contentFadeIn}>
                <FormTabs
                  tabs={SUB_TABS.map((tab) => tab.label)}
                  activeTab={SUB_TABS.find((tab) => tab.id === activeSubTab)!.label}
                  onTabChange={(label) => {
                    const match = SUB_TABS.find((tab) => tab.label === label);
                    if (match) setActiveSubTab(match.id);
                  }}
                />
              </motion.div>

              {activeSubTab === "financials" && (
                <motion.div variants={contentFadeIn}>
                  <h3 className="text-sm font-medium text-meristem-grey-700 sm:text-base dark:text-white">
                    {symbol} Financials
                  </h3>
                  <div className="mt-4">
                    <FinancialLine label="Revenue" value={`₦${companyFinancials.revenue.toFixed(2)}B`} />
                    <FinancialLine label="Net Income" value={`₦${companyFinancials.netIncome.toFixed(2)}B`} />
                    <FinancialLine
                      label="EPS (TTM)"
                      value={companyFinancials.epsTTM.toFixed(2)}
                      info="Earnings Per Share over the trailing twelve months."
                    />
                    <FinancialLine
                      label="PE (Trailing)"
                      value={companyFinancials.peTrailing.toFixed(1)}
                      info="Price-to-Earnings ratio based on the trailing twelve months' earnings."
                    />
                    <FinancialLine
                      label="Forward PE"
                      value={companyFinancials.forwardPE.toFixed(1)}
                      info="Price-to-Earnings ratio based on projected future earnings."
                    />
                    <FinancialLine
                      label="Book Value / Share"
                      value={`₦${companyFinancials.bookValuePerShare.toFixed(2)}`}
                    />
                  </div>
                </motion.div>
              )}

              {activeSubTab === "about" && (
                <motion.div variants={contentFadeIn}>
                  <p className="text-xs leading-relaxed text-meristem-grey-400 sm:text-sm dark:text-dark-200">
                    {stockDetails.about}
                  </p>
                </motion.div>
              )}

              {activeSubTab === "trading-stats" && (
                <motion.div variants={contentFadeIn}>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-medium text-meristem-grey-400 sm:text-base dark:text-dark-100">
                      Trading Stats
                    </h3>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button className="text-[#00643C] transition-colors hover:text-[#004d2e] dark:text-[#289C6B] dark:hover:text-[#33b37d]">
                          <Info className="size-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[200px] bg-meristem-grey-700 text-white dark:bg-dark-500">
                        <p className="text-xs">
                          Real-time trading statistics for {symbol}
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:gap-x-8 sm:gap-y-4">
                    <StatRow
                      label="Best Bid Price"
                      value={stockDetails.stats.bestBidPrice.toFixed(2)}
                    />
                    <StatRow
                      label="Best Offer Price"
                      value={stockDetails.stats.bestOfferPrice.toFixed(2)}
                    />
                    <StatRow
                      label="Best Bid Quantity"
                      value={stockDetails.stats.bestBidQuantity.toLocaleString()}
                    />
                    <StatRow
                      label="Best Offer Quantity"
                      value={stockDetails.stats.bestOfferQuantity.toLocaleString()}
                    />
                    <StatRow
                      label="Closing Price"
                      value={stockDetails.stats.closingPrice.toFixed(2)}
                    />
                    <StatRow
                      label="Highest Price"
                      value={stockDetails.stats.highestPrice.toFixed(2)}
                    />
                    <StatRow
                      label="Bid Depth"
                      value={stockDetails.stats.bidDepth.toLocaleString()}
                    />
                    <StatRow
                      label="Opening Price"
                      value={stockDetails.stats.openingPrice.toFixed(2)}
                    />
                    <StatRow
                      label="Quantity Traded"
                      value={stockDetails.stats.quantityTraded.toLocaleString()}
                    />
                    <StatRow
                      label="Price Change"
                      value={stockDetails.stats.priceChange.toFixed(1)}
                    />
                    <StatRow
                      label="Percentage Change"
                      value={stockDetails.stats.percentageChange.toFixed(2)}
                    />
                    <StatRow
                      label="Value Traded"
                      value={stockDetails.stats.valueTraded.toLocaleString()}
                    />
                    <StatRow
                      label="Volume Traded"
                      value={stockDetails.stats.volumeTraded.toLocaleString()}
                    />
                    <StatRow
                      label="Offer Depth"
                      value={stockDetails.stats.offerDepth.toLocaleString()}
                    />
                  </div>
                </motion.div>
              )}

              {activeSubTab === "news" && (
                <motion.div variants={contentFadeIn} className="divide-y divide-meristem-grey-150 dark:divide-dark-500">
                  {news.map((item) => (
                    <div key={item.title} className="py-3 first:pt-0">
                      <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs text-meristem-grey-400 dark:text-dark-200">
                        {item.source} • {item.date}
                      </p>
                    </div>
                  ))}
                </motion.div>
              )}

              {activeSubTab === "dividends" && (
                <motion.div variants={contentFadeIn}>
                  <h3 className="text-sm font-medium text-meristem-grey-700 sm:text-base dark:text-white">
                    Dividends History
                  </h3>
                  <div className="mt-4 divide-y divide-meristem-grey-150 dark:divide-dark-500">
                    {dividendHistory.map((dividend) => (
                      <div key={dividend.year} className="flex items-center justify-between py-3">
                        <div>
                          <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">
                            {dividend.year}
                          </p>
                          <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                            Paid {dividend.paymentDate}
                          </p>
                        </div>
                        <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">
                          ₦{dividend.amountPerShare.toFixed(2)} /share
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </>
          )}

          {activeTab === "order-book" && (
            <motion.div variants={contentFadeIn}>
              <h3 className="text-sm font-medium text-meristem-grey-700 sm:text-base dark:text-white">
                Order Book
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-msbl-green-25 p-4 dark:bg-msbl-green/10">
                  <p className="text-xs font-medium text-msbl-green-750 dark:text-msbl-green">Bids</p>
                  <div className="mt-3 space-y-3">
                    <OrderBookRow
                      label="Best Bid Price"
                      value={`₦${stockDetails.financials.bids.bestBidPrice.toFixed(2)}`}
                    />
                    <OrderBookRow
                      label="Bid Quantity"
                      value={stockDetails.financials.bids.bestBidQuantity.toLocaleString()}
                    />
                    <OrderBookRow
                      label="Bid Depth"
                      value={stockDetails.financials.bids.bidDepth.toLocaleString()}
                    />
                  </div>
                </div>
                <div className="rounded-xl bg-error/5 p-4 dark:bg-error/10">
                  <p className="text-xs font-medium text-error">Offers</p>
                  <div className="mt-3 space-y-3">
                    <OrderBookRow
                      label="Best Offer Price"
                      value={`₦${stockDetails.financials.offers.bestOfferPrice.toFixed(2)}`}
                    />
                    <OrderBookRow
                      label="Offer Quantity"
                      value={stockDetails.financials.offers.bestOfferQuantity.toLocaleString()}
                    />
                    <OrderBookRow
                      label="Offer Depth"
                      value={stockDetails.financials.offers.offerDepth.toLocaleString()}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 sm:gap-x-8 sm:gap-y-4">
                <StatRow
                  label="Quantity Traded"
                  value={stockDetails.financials.trades.quantityTraded.toLocaleString()}
                />
                <StatRow
                  label="Value Traded"
                  value={stockDetails.financials.trades.valueTraded.toLocaleString()}
                />
                <StatRow
                  label="Volume Traded"
                  value={stockDetails.financials.trades.volumeTraded.toLocaleString()}
                />
                <StatRow
                  label="Closing Price"
                  value={stockDetails.financials.trades.closingPrice.toFixed(2)}
                />
              </div>
            </motion.div>
          )}

          {activeTab === "holdings" && (
            <motion.div variants={contentFadeIn}>
              <h3 className="text-sm font-medium text-meristem-grey-700 sm:text-base dark:text-white">
                My Holdings
              </h3>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-400 dark:bg-dark-550">
                  <Image
                    src={displayLogo}
                    alt={symbol}
                    width={48}
                    height={48}
                    className="size-9 object-contain"
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{symbol}</p>
                  <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{displayFullName}</p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 sm:gap-x-8">
                <StatRow label="Units Held" value={MOCK_OWNED_SHARES.toLocaleString()} />
                <StatRow
                  label="Current Value"
                  value={`₦${holdingsValue.toLocaleString("en-NG", { minimumFractionDigits: 2 })}`}
                />
                <StatRow
                  label="Average Cost"
                  value={`₦${displayPrice.toLocaleString("en-NG", { minimumFractionDigits: 2 })}`}
                />
                <StatRow
                  label="Today's Change"
                  value={`${isPositive ? "+" : ""}${periodChangePercent.toFixed(2)}%`}
                />
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[10px] text-meristem-grey-400 sm:text-xs dark:text-dark-200">
        {label}
      </span>
      <span className="text-[10px] font-medium text-meristem-grey-700 sm:text-xs dark:text-white">
        {value}
      </span>
    </div>
  );
}

function OrderBookRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-meristem-grey-500 dark:text-dark-200">{label}</span>
      <span className="text-xs font-medium text-meristem-grey-700 dark:text-white">{value}</span>
    </div>
  );
}

