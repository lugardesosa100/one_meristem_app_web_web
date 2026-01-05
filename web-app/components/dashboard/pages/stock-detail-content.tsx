"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  Star,
  ArrowUpRight,
  Plus,
  Minus,
  Info,
  ArrowLeftRight,
  FileText,
  BarChart3,
  History,
} from "lucide-react";
import { Area, AreaChart, XAxis, YAxis, CartesianGrid } from "recharts";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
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
import { PageBreadcrumb } from "@/components/dashboard/stock/page-breadcrumb";
import { BuySharesPanel } from "@/components/dashboard/stock/buy-shares-panel";
import { SellSharesPanel } from "@/components/dashboard/stock/sell-shares-panel";
import { SetPriceAlertDialog } from "@/components/dashboard/stock/set-price-alert-dialog";
import { CompareStocksDialog } from "@/components/dashboard/stock/compare-stocks-dialog";
import { stocksData, type StockListing } from "@/data/stocks-mock-data";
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

const getQuickActions = (symbol: string) => [
  { id: "price-alert", icon: ArrowLeftRight, label: "Set Price Alert" },
  {
    id: "financials",
    icon: FileText,
    label: "Details of Financials",
    href: `/msbl/buy-stocks/${symbol}/details-of-financials`,
  },
  { id: "compare", icon: BarChart3, label: "Compare Stocks" },
  { id: "history", icon: History, label: "Trade History", href: "/msbl/trade-history" },
];

const CHART_BOX_SHADOW =
  "0px 0px 0px 0px #00000003, 0px 12.73px 26.73px 0px #00000003, 0px 48.38px 48.38px 0px #00000003, 0px 109.48px 66.2px 0px #00000003, 0px 194.77px 77.65px 0px #00000000, 0px 304.25px 85.29px 0px #00000000";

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

export function StockDetailContent({ symbol }: StockDetailContentProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<StockTimePeriod>("1W");
  const [isFavorite, setIsFavorite] = useState(false);
  const [showBuyPanel, setShowBuyPanel] = useState(false);
  const [showSellPanel, setShowSellPanel] = useState(false);
  const [showPriceAlertDialog, setShowPriceAlertDialog] = useState(false);
  const [showCompareStocksDialog, setShowCompareStocksDialog] = useState(false);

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

  return (
    <motion.div
      className="w-full max-w-[1100px] space-y-4 sm:space-y-6 xl:mx-auto"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBreadcrumb
          items={[
            { label: "Buy Stocks", href: "/msbl/buy-stocks" },
            { label: symbol },
          ]}
        />
      </motion.div>

      <div className="grid gap-4 lg:grid-cols-[1fr_380px] lg:gap-6">
        <div className="space-y-4 lg:space-y-6">
          <motion.div
            variants={contentFadeIn}
            className="rounded-xl border border-meristem-grey-150 bg-white p-4 sm:p-6 dark:border-dark-500 dark:bg-dark-700"
            style={{ boxShadow: CHART_BOX_SHADOW }}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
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

            <div className="mt-3">
              <p className="text-sm text-meristem-grey-300 dark:text-dark-200">
                {displayFullName}
              </p>
              <p className="mt-1 text-2xl font-semibold text-meristem-grey-500 sm:text-3xl dark:text-dark-100">
                ₦
                {displayPrice.toLocaleString("en-NG", {
                  minimumFractionDigits: 2,
                })}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className={cn(
                    "text-xs sm:text-sm",
                    isPositive ? "text-msbl-green-300" : "text-error"
                  )}
                >
                  {isPositive ? "▲" : "▼"} {isPositive ? "+" : "-"}₦
                  {changeAmount.toFixed(2)} ({isPositive ? "+" : ""}
                  {periodChangePercent.toFixed(2)}%)
                </span>
                <span className="text-xs text-meristem-grey-500 dark:text-dark-100">
                  • {periodDisplayLabels[selectedPeriod]}
                </span>
              </div>
            </div>

            <div className="scrollbar-hide mt-4 flex items-center gap-1.5 overflow-x-auto sm:mt-6 sm:gap-2">
              {timePeriods.map((period) => (
                <button
                  key={period.id}
                  onClick={() => setSelectedPeriod(period.id)}
                  className={cn(
                    "shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-medium transition-all sm:px-3 sm:py-1.5",
                    selectedPeriod === period.id
                      ? "border-transparent bg-msbl-green-400 text-meristem-grey-350 dark:bg-dark-green-100 dark:text-dark-100"
                      : "border-meristem-grey-150 bg-transparent text-meristem-grey-200 hover:bg-meristem-grey-50 dark:border-dark-400 dark:text-dark-200 dark:hover:bg-meristem-grey-800"
                  )}
                >
                  {period.label}
                </button>
              ))}
            </div>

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

          <motion.div variants={contentFadeIn} className="flex gap-3 lg:hidden">
            <Button
              onClick={() => {
                setShowBuyPanel(!showBuyPanel);
                setShowSellPanel(false);
              }}
              className="h-12 flex-1 rounded-lg bg-[var(--subsidiary-primary)] text-sm font-medium text-white hover:bg-[var(--subsidiary-primary-dark)]"
            >
              <Plus className="mr-2 size-4" />
              Buy
            </Button>
            <Button
              onClick={() => {
                setShowSellPanel(!showSellPanel);
                setShowBuyPanel(false);
              }}
              variant="outline"
              className="h-12 flex-1 rounded-lg border-error text-sm font-medium text-error hover:bg-error/10 hover:text-error"
            >
              <Minus className="mr-2 size-4" />
              Sell
            </Button>
          </motion.div>

          <AnimatePresence>
            {showBuyPanel && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="lg:hidden"
              >
                <BuySharesPanel
                  isOpen={showBuyPanel}
                  onClose={() => setShowBuyPanel(false)}
                  symbol={symbol}
                  stockName={displayFullName}
                  sharePrice={stockDetails.sharePrice}
                  minShares={stockDetails.minShares}
                  processingFee={stockDetails.processingFee}
                  logo={displayLogo}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showSellPanel && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="lg:hidden"
              >
                <SellSharesPanel
                  isOpen={showSellPanel}
                  onClose={() => setShowSellPanel(false)}
                  symbol={symbol}
                  stockName={displayFullName}
                  sharePrice={stockDetails.sharePrice}
                  ownedShares={MOCK_OWNED_SHARES}
                  processingFee={stockDetails.processingFee}
                  logo={displayLogo}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            variants={contentFadeIn}
            className="rounded-xl border-0 bg-meristem-grey-75 p-4 shadow-[1px_1px_7px_0px_#00000012,0px_10px_20px_0px_#0000000A] sm:p-6 dark:border dark:border-dark-500 dark:bg-dark-700 dark:shadow-[1px_1px_7px_0px_#00000012,0px_10px_20px_0px_#0000000A]"
          >
            <h3 className="text-sm font-medium text-meristem-grey-700 sm:text-base dark:text-dark-100">
              About {symbol}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-meristem-grey-400 sm:mt-3 sm:text-sm dark:text-dark-200">
              {stockDetails.about}
            </p>
          </motion.div>

          <motion.div
            variants={contentFadeIn}
            className="rounded-xl border border-meristem-grey-150 bg-white p-4 sm:p-6 dark:border-[#2C2C2C] dark:bg-dark-700"
            style={{ boxShadow: CHART_BOX_SHADOW }}
          >
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-medium text-meristem-grey-400 sm:text-base dark:text-dark-100">
                Stats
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

          <motion.div variants={contentFadeIn} className="space-y-3 lg:hidden">
            <h3 className="text-sm font-medium text-meristem-grey-700 sm:text-base dark:text-white">
              Quick Actions
            </h3>
            {getQuickActions(symbol).map((action) => (
              <QuickActionButton
                key={action.id}
                icon={action.icon}
                label={action.label}
                href={action.href}
                onClick={
                  action.id === "price-alert"
                    ? () => setShowPriceAlertDialog(true)
                    : action.id === "compare"
                    ? () => setShowCompareStocksDialog(true)
                    : undefined
                }
              />
            ))}
          </motion.div>
        </div>

        <div className="hidden space-y-4 lg:block lg:space-y-6">
          <motion.div
            variants={contentFadeIn}
            className="rounded-xl border border-meristem-grey-150 bg-white p-6 dark:border-dark-500 dark:bg-dark-700"
            style={{ boxShadow: "0px 6px 12px 0px #0000000A" }}
          >
            <h3 className="text-base font-medium text-meristem-grey-700 dark:text-white">
              Quick Actions
            </h3>
            <div className="mt-4 space-y-3">
              {getQuickActions(symbol).map((action) => (
                <QuickActionButton
                  key={action.id}
                  icon={action.icon}
                  label={action.label}
                  href={action.href}
                  onClick={
                    action.id === "price-alert"
                      ? () => setShowPriceAlertDialog(true)
                      : action.id === "compare"
                      ? () => setShowCompareStocksDialog(true)
                      : undefined
                  }
                />
              ))}
            </div>
          </motion.div>

          <motion.div variants={contentFadeIn} className="flex gap-3">
            <Button
              onClick={() => {
                setShowBuyPanel(!showBuyPanel);
                setShowSellPanel(false);
              }}
              className="h-12 flex-1 rounded-lg bg-[var(--subsidiary-primary)] text-sm font-medium text-white hover:bg-[var(--subsidiary-primary-dark)]"
            >
              <Plus className="mr-2 size-4" />
              Buy
            </Button>
            <Button
              onClick={() => {
                setShowSellPanel(!showSellPanel);
                setShowBuyPanel(false);
              }}
              variant="outline"
              className="h-12 flex-1 rounded-lg border-error text-sm font-medium text-error hover:bg-error/10 hover:text-error"
            >
              <Minus className="mr-2 size-4" />
              Sell
            </Button>
          </motion.div>

          <AnimatePresence>
            {showBuyPanel && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <BuySharesPanel
                  isOpen={showBuyPanel}
                  onClose={() => setShowBuyPanel(false)}
                  symbol={symbol}
                  stockName={displayFullName}
                  sharePrice={stockDetails.sharePrice}
                  minShares={stockDetails.minShares}
                  processingFee={stockDetails.processingFee}
                  logo={displayLogo}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showSellPanel && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <SellSharesPanel
                  isOpen={showSellPanel}
                  onClose={() => setShowSellPanel(false)}
                  symbol={symbol}
                  stockName={displayFullName}
                  sharePrice={stockDetails.sharePrice}
                  ownedShares={MOCK_OWNED_SHARES}
                  processingFee={stockDetails.processingFee}
                  logo={displayLogo}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <SetPriceAlertDialog
        open={showPriceAlertDialog}
        onOpenChange={setShowPriceAlertDialog}
        symbol={symbol}
      />

      <CompareStocksDialog
        open={showCompareStocksDialog}
        onOpenChange={setShowCompareStocksDialog}
        initialSymbol={symbol}
      />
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

function QuickActionButton({
  icon: Icon,
  label,
  href,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  href?: string;
  onClick?: () => void;
}) {
  const content = (
    <>
      <div className="flex items-center gap-3">
        <div className="flex size-8 items-center justify-center rounded-lg bg-[var(--subsidiary-primary)]/10 sm:size-10">
          <Icon className="size-4 text-[var(--subsidiary-primary)] sm:size-5" />
        </div>
        <span className="text-xs text-meristem-grey-500 sm:text-sm dark:text-dark-100">
          {label}
        </span>
      </div>
      <ArrowUpRight className="size-4 text-meristem-grey-500 dark:text-dark-100" />
    </>
  );

  const className =
    "flex w-full items-center justify-between rounded-lg border border-meristem-grey-150 bg-white p-3 transition-colors hover:bg-meristem-grey-75 sm:p-4 dark:border-dark-500 dark:bg-dark-650 dark:hover:bg-dark-500";

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button className={className} onClick={onClick}>
      {content}
    </button>
  );
}
