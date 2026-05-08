"use client";

import { motion, AnimatePresence } from "motion/react";
import { useState, useEffect, useCallback, useRef } from "react";
import { PieChartIcon } from "@/components/svgs/pie-chart-icon";

interface RateItem {
  id: string;
  fundId?: string;
  isSubscribed?: boolean;
  fundName: string;
  price: string;
  currency: string;
  tenor: string;
  rate: string;
  riskLevel: "Low" | "Medium" | "High";
}

interface TodaysRatesSliderProps {
  rates: RateItem[];
  onRateClick?: (rate: RateItem) => void;
  autoScrollInterval?: number;
  className?: string;
}

function getRiskColor(level: string) {
  switch (level) {
    case "Low":
      return "text-msbl-green-300";
    case "Medium":
      return "text-msbl-green-300";
    case "High":
      return "text-error";
    default:
      return "text-meristem-grey-500";
  }
}

export function TodaysRatesSlider({
  rates,
  onRateClick,
  autoScrollInterval = 4000,
  className = "",
}: TodaysRatesSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const startAutoScroll = useCallback(() => {
    intervalRef.current = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % rates.length);
    }, autoScrollInterval);
  }, [rates.length, autoScrollInterval]);

  const stopAutoScroll = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (rates.length > 1) {
      startAutoScroll();
    }
    return stopAutoScroll;
  }, [rates.length, startAutoScroll, stopAutoScroll]);

  const goToSlide = (index: number) => {
    stopAutoScroll();
    setActiveIndex(index);
    startAutoScroll();
  };

  if (rates.length === 0) return null;

  const currentRate = rates[activeIndex];

  return (
    <div className={`${className}`}>
      {/* Header - outside border */}
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-normal text-meristem-grey-800 dark:text-white">
          Today&apos;s Rates
        </h3>
        {/* Pagination Dots */}
        <div className="flex items-center gap-1.5">
          {rates.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`rounded-full transition-all duration-300 ${
                index === activeIndex
                  ? "h-2 w-8 bg-[var(--subsidiary-primary)]"
                  : "h-2 w-2 bg-meristem-grey-250 dark:bg-dark-300"
              }`}
              aria-label={`Go to rate ${index + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Bordered card content */}
      <div
        className={`overflow-hidden rounded-xl bg-neutral-100 dark:border-dark-300 dark:bg-dark-750 ${onRateClick ? "cursor-pointer transition-opacity hover:opacity-80" : ""}`}
        onClick={() => onRateClick?.(currentRate)}
      >
        <div className="relative overflow-hidden px-3.5 pt-3 pb-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            {/* Fund Name & Price */}
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-transparent border border-neutral-350  dark:bg-dark-400">
                <PieChartIcon className="text-meristem-grey-650 dark:text-dark-200" />
              </div>
              <div className="flex flex-1 items-center justify-between">
                <span className="text-sm font-normal text-meristem-grey-600 dark:text-dark-150">
                  {currentRate.fundName}
                </span>
                <span className="text-base font-medium text-meristem-grey-650 dark:text-white">
                  {currentRate.currency} {currentRate.price}
                </span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
        {/* Metrics Row - flush with card edges */}
        <div className="flex items-center justify-between gap-2 whitespace-nowrap border-3 border-meristem-grey-150 rounded-b-xl px-3 py-2.5 dark:border-dark-300">
              <div className="flex shrink-0 items-center gap-1">
                <span className="text-xs text-meristem-grey-400 dark:text-dark-200">
                  Tenor:
                </span>
                <span className="text-sm font-normal text-meristem-grey-650 dark:text-white">
                  {currentRate.tenor}
                </span>
              </div>
              <div className="h-4 w-px shrink-0 bg-meristem-grey-200 dark:bg-dark-300" />
              <div className="flex shrink-0 items-center gap-1">
                <span className="text-xs text-meristem-grey-400 dark:text-dark-200">
                 {currentRate.fundName === "Money Market Fund" ? "Rate:" : "Offer:"} 
                </span>
                <span className="text-sm font-normal text-meristem-grey-650 dark:text-white">
                  {currentRate.rate}
                </span>
              </div>
              <div className="h-4 w-px shrink-0 bg-meristem-grey-200 dark:bg-dark-300" />
              <div className="flex shrink-0 items-center gap-1">
                <span className="text-xs text-meristem-grey-400 dark:text-dark-200">
                  Risk Level:
                </span>
                <span className={`text-sm font-normal ${getRiskColor(currentRate.riskLevel)}`}>
                  {currentRate.riskLevel}
                </span>
              </div>
            </div>
      </div>
    </div>
  );
}
