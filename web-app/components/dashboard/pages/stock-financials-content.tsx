"use client";

import { useMemo } from "react";
import { motion } from "motion/react";
import { Info } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { PageBreadcrumb } from "@/components/dashboard/stock/page-breadcrumb";
import {
  getStockDetails,
  type FinancialSection,
} from "@/data/stock-details-mock-data";
import {
  contentFadeIn,
  staggerChildren,
  sectionFadeIn,
} from "@/components/dashboard/animation-variants";

interface StockFinancialsContentProps {
  symbol: string;
}

const formatNumber = (value: number) => {
  return value.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatWholeNumber = (value: number) => {
  return value.toLocaleString("en-NG");
};

interface FinancialRowProps {
  label: string;
  value: string | number;
}

function FinancialRow({ label, value }: FinancialRowProps) {
  const formattedValue =
    typeof value === "number" ? formatWholeNumber(value) : value;

  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-xs text-meristem-grey-200 sm:text-sm dark:text-dark-200">
        {label}
      </span>
      <span className="text-xs font-medium text-meristem-grey-600 sm:text-sm dark:text-dark-100">
        {formattedValue}
      </span>
    </div>
  );
}

interface FinancialSectionCardProps {
  title: string;
  data: FinancialSection;
  index: number;
}

function FinancialSectionCard({
  title,
  data,
  index,
}: FinancialSectionCardProps) {
  const rows = [
    { label: "Best Bid Price", value: formatNumber(data.bestBidPrice) },
    { label: "Best Offer Price", value: formatNumber(data.bestOfferPrice) },
    { label: "Best Bid Quantity", value: data.bestBidQuantity },
    { label: "Best Offer Quantity", value: data.bestOfferQuantity },
    { label: "Closing Price", value: formatNumber(data.closingPrice) },
    { label: "Highest Price", value: formatNumber(data.highestPrice) },
    { label: "Bid Depth", value: data.bidDepth },
    { label: "Opening Price", value: formatNumber(data.openingPrice) },
    { label: "Quantity Traded", value: data.quantityTraded },
    { label: "Price Change", value: formatNumber(data.priceChange) },
    { label: "Percentage Change", value: formatNumber(data.percentageChange) },
    { label: "Value Traded", value: formatNumber(data.valueTraded) },
    { label: "Volume Traded", value: data.volumeTraded },
    { label: "Offer Depth", value: data.offerDepth },
  ];

  return (
    <motion.div
      variants={sectionFadeIn}
      custom={index}
      className="rounded-xl border border-meristem-grey-150 bg-white p-4 sm:p-6 dark:border-dark-500 dark:bg-dark-700"
      style={{
        boxShadow:
          "0px 0px 0px 0px #00000003, 0px 12.73px 26.73px 0px #00000003, 0px 48.38px 48.38px 0px #00000003, 0px 109.48px 66.2px 0px #00000003, 0px 194.77px 77.65px 0px #00000000, 0px 304.25px 85.29px 0px #00000000",
      }}
    >
      <div className="flex items-center gap-2">
        <h2 className="font-medium text-meristem-grey-400 text-base dark:text-dark-100">
          {title}
        </h2>
        <Tooltip>
          <TooltipTrigger asChild>
            <button className="text-[#00643C] transition-colors hover:text-[#004d2e] dark:text-[#289C6B] dark:hover:text-[#33b37d]">
              <Info className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent className="max-w-[200px] bg-meristem-grey-700 text-white dark:bg-dark-500">
            <p className="text-xs">Real-time {title.toLowerCase()} data</p>
          </TooltipContent>
        </Tooltip>
      </div>

      <div className="mt-4 hidden grid-cols-2 gap-x-8 sm:grid">
        <div className="space-y-1">
          {rows.slice(0, 7).map((row) => (
            <FinancialRow key={row.label} label={row.label} value={row.value} />
          ))}
        </div>
        <div className="space-y-1">
          {rows.slice(7).map((row) => (
            <FinancialRow key={row.label} label={row.label} value={row.value} />
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-1 sm:hidden">
        {rows.map((row) => (
          <FinancialRow key={row.label} label={row.label} value={row.value} />
        ))}
      </div>
    </motion.div>
  );
}

export function StockFinancialsContent({
  symbol,
}: StockFinancialsContentProps) {
  const stockDetails = useMemo(() => getStockDetails(symbol), [symbol]);

  if (!stockDetails) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-meristem-grey-400 dark:text-dark-200">
          Stock details not found
        </p>
      </div>
    );
  }

  const { financials } = stockDetails;

  const sections = [
    { title: "Trades", data: financials.trades },
    { title: "Bids", data: financials.bids },
    { title: "Offers", data: financials.offers },
  ];

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerChildren}
      className="space-y-6"
    >
      <motion.div
        variants={contentFadeIn}
        className="mx-auto max-w-[560px] min-[1440px]:max-w-[680px]"
      >
        <PageBreadcrumb
          items={[
            { label: "Buy Stocks", href: "/msbl/buy-stocks" },
            { label: symbol, href: `/msbl/buy-stocks/${symbol}` },
            { label: "Details of Financials" },
          ]}
        />
      </motion.div>

      <motion.div
        variants={staggerChildren}
        className="mx-auto max-w-[560px] space-y-4 min-[1440px]:max-w-[680px] sm:space-y-6"
      >
        {sections.map((section, index) => (
          <FinancialSectionCard
            key={section.title}
            title={section.title}
            data={section.data}
            index={index}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}
