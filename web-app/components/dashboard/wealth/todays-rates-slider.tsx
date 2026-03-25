"use client";

import { motion, AnimatePresence } from "motion/react";
import { useState, useEffect, useCallback, useRef } from "react";

interface RateItem {
  id: string;
  fundName: string;
  price: string;
  currency: string;
  tenor: string;
  rate: string;
  riskLevel: "Low" | "Medium" | "High";
}

interface TodaysRatesSliderProps {
  rates: RateItem[];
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
        <h3 className="text-sm font-semibold text-meristem-grey-800 dark:text-white">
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
                  ? "h-2 w-5 bg-[var(--subsidiary-primary)]"
                  : "h-2 w-2 bg-meristem-grey-250 dark:bg-dark-300"
              }`}
              aria-label={`Go to rate ${index + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Bordered card content */}
      <div className="rounded-xl border border-meristem-grey-150 bg-white p-3.5 dark:border-dark-300 dark:bg-dark-750">
        <div className="relative min-h-[90px] overflow-hidden">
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
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-meristem-grey-75 dark:bg-dark-400">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="text-meristem-grey-500 dark:text-dark-200"
                >
                  <path
                    d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.67v-1.93c-1.71-.36-3.16-1.46-3.27-3.4h1.96c.1 1.05.82 1.87 2.65 1.87 1.96 0 2.4-.98 2.4-1.59 0-.83-.44-1.61-2.67-2.14-2.48-.6-4.18-1.62-4.18-3.67 0-1.72 1.39-2.84 3.11-3.21V4h2.67v1.95c1.86.45 2.79 1.86 2.85 3.39H14.3c-.05-1.11-.64-1.87-2.22-1.87-1.5 0-2.4.68-2.4 1.64 0 .84.65 1.39 2.67 1.94s4.18 1.36 4.18 3.85c0 1.89-1.44 2.98-3.12 3.19z"
                    fill="currentColor"
                  />
                </svg>
              </div>
              <div className="flex flex-1 items-center justify-between">
                <span className="text-sm font-medium text-meristem-grey-600 dark:text-dark-150">
                  {currentRate.fundName}
                </span>
                <span className="text-base font-bold text-meristem-grey-800 dark:text-white">
                  {currentRate.currency} {currentRate.price}
                </span>
              </div>
            </div>

            {/* Metrics Row */}
            <div className="flex items-center gap-2 rounded-lg border border-meristem-grey-150 px-3 py-2.5 dark:border-dark-300">
              <div className="flex flex-1 items-center gap-1">
                <span className="text-xs text-meristem-grey-400 dark:text-dark-200">
                  Tenor:
                </span>
                <span className="text-xs font-semibold text-meristem-grey-700 dark:text-white">
                  {currentRate.tenor}
                </span>
              </div>
              <div className="h-4 w-px bg-meristem-grey-200 dark:bg-dark-300" />
              <div className="flex flex-1 items-center gap-1">
                <span className="text-xs text-meristem-grey-400 dark:text-dark-200">
                  Rate:
                </span>
                <span className="text-xs font-semibold text-meristem-grey-700 dark:text-white">
                  {currentRate.rate}
                </span>
              </div>
              <div className="h-4 w-px bg-meristem-grey-200 dark:bg-dark-300" />
              <div className="flex flex-1 items-center gap-1">
                <span className="text-xs text-meristem-grey-400 dark:text-dark-200">
                  Risk Level:
                </span>
                <span className={`text-xs font-semibold ${getRiskColor(currentRate.riskLevel)}`}>
                  {currentRate.riskLevel}
                </span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      </div>
    </div>
  );
}
