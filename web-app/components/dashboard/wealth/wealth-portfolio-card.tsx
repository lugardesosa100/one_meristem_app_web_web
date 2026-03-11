"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { Eye, EyeOff, ChevronDown, TrendingUp, TrendingDown, ArrowUp, ArrowDown } from "lucide-react";
import { useState } from "react";
import { useTheme } from "next-themes";
import { useSubsidiary } from "@/components/providers/subsidiary-provider";
import { formatNumber } from "@/lib/utils";

interface WealthPortfolioCardProps {
  portfolioBalance: string;
  profit: number;
  profitPercentage: number;
  currency?: string;
  onViewBreakdown?: () => void;
  isVisible?: boolean;
  onToggleVisibility?: () => void;
  valueChange?: string;
}

export function WealthPortfolioCard({
  portfolioBalance,
  profit,
  profitPercentage,
  currency = "NGN",
  onViewBreakdown,
  isVisible = true,
  onToggleVisibility,
  valueChange,
}: WealthPortfolioCardProps) {
  const { subsidiary } = useSubsidiary();
  const { theme } = useTheme();
  const [showBalance, setShowBalance] = useState(isVisible);
  const isProfitPositive = profitPercentage > 0;

  return (
    <motion.div
      className={`relative overflow-hidden rounded-2xl shadow-lg ${ theme === "dark" ? "bg-[var(--color-secondary-purple-900)]" : "bg-[var(--color-secondary-purple-100)]" }`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      suppressHydrationWarning
    >
      {/* Background Pattern */}
      <div
        className="absolute inset-0 rounded-2xl"
        style={{
          backgroundImage: theme === "dark" ? `url('/images/wealth-background-dark-mode.svg')` : `url('/images/wealth-background.svg')`,
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundSize: "cover",
          backgroundBlendMode: "overlay",
        }}
        suppressHydrationWarning
      />

      {/* Content Overlay */}
      <div className="relative z-10 flex flex-col p-6 text-slate-800 lg:p-8 pb-20" style={{ minHeight: "280px" }}>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-medium sm:text-sm text-meristem-grey-500 dark:text-dark-200">Portfolio Balance</p>
          <div className="flex items-center gap-2 sm:gap-3 ">
            <button className="flex items-center gap-1 rounded-3xl bg-neutral-100 px-2 py-1.5 text-xs font-medium transition-colors hover:bg-neutral-300 sm:px-2 sm:py-1.5 sm:text-sm dark:bg-neutral-700 text-meristem-grey-400 dark:text-meristem-grey-920">
              {/* <span className="inline-block h-4 w-5 rounded bg-gradient-to-b from-green-400 to-green-600" /> */}
              <Image
                src="/images/nigeria-flag-icon.svg"
                alt="Naira"
                width={16}
                height={16}
                className="h-4 w-4"
                suppressHydrationWarning
              />
              {currency}
              <ChevronDown className="h-3 w-3 sm:h-4 sm:w-4" />
            </button>
          </div>
        </div>

        {/* Balance Section */}
        <motion.div
          className="mb-0 flex items-center mb-4 gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: showBalance ? 1 : 0.3 }}
          transition={{ duration: 0.3 }}
          style={{backgroundColor: ""}}
        >
          <Image
            src={theme === "dark" ? "/images/naira-icon-dark-mode.svg" : "/images/naira-icon.svg"}
            alt="Naira"
            width={32}
            height={32}
            className="h-8 w-8"
            suppressHydrationWarning
          />
          <h2 className="text-4xl font-bold lg:text-5xl tracking-tight text-meristem-grey-600 dark:text-dark-100">
            {showBalance ? portfolioBalance : "••••••••••"}
          </h2>
          {/* Eye toggle */}
          <button
            onClick={() => {
              setShowBalance(!showBalance);
              onToggleVisibility?.();
            }}
            className="rounded-md bg-black/5 p-1.5  transition-colors hover:bg-black/10 sm:p-2 ml-auto"
          >
            {showBalance ? (
              <Eye color={""} className="h-4 w-4 sm:h-5 sm:w-5" />
            ) : (
              <EyeOff className="h-4 w-4 sm:h-5 sm:w-5" />
            )}
          </button>
        </motion.div>

        {/* Day Change Section - Percentage and Value */}
        <div className="flex flex-col  gap-4 mb-8">
          {!showBalance ? (
            <div className="inline-flex rounded-full bg-black/5 px-4 py-2 w-fit">
              <span className="text-xs font-medium">•••••</span>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              {/* Value Change Row */}
              <div className="flex items-center gap-2">
                {/* {isProfitPositive ? (
                  <TrendingUp className="h-5 w-5 text-slate-600" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-red-600" />
                )} */}
                {
                  isProfitPositive ?( 
                     <span className="text-sm sm:text-base font-medium text-meristem-grey-500 dark:text-dark-200">
                      Your profit is <span className="text-msbl-green-500 "> {valueChange || formatNumber(profit)} </span>
                     </span>
                  ) : (
                    <span className="text-sm sm:text-base font-medium text-red-600">
                      {valueChange || formatNumber(profit)}
                    </span>
                  )
                }
               
              </div>

              {/* Percentage Pill */}
              <div
                className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold ${
                  isProfitPositive
                    ? "bg-msbl-green-100 text-msbl-green-300"
                    : "bg-meristem-red-50 text-error"
                }`}
              >
                {
                  isProfitPositive ? (
                    <ArrowUp strokeWidth={2} className="mr-1 h-3.5 w-3.5 text-msbl-green-300" />
                  ) : (
                    <ArrowDown strokeWidth={2} className="mr-1 h-3.5 w-3.5 text-error" />
                  )
                }
                {formatNumber(profitPercentage)}%
              </div>
            </div>
          )}
        </div>

        {/* View Portfolio Breakdown Button - Full Width at Bottom */}
        <motion.button
          onClick={onViewBreakdown}
          className="absolute bottom-0 left-0 right-0 rounded-bl-2xl rounded-br-2xl px-6 py-4 font-medium text-white transition-all hover:shadow-lg active:scale-95"
          style={{ backgroundColor: subsidiary.colors.primaryDark }}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm sm:text-base">View Portfolio Breakdown</span>
            <div className="flex items-center justify-center border p-2 rounded-full bg-white transition-colors group-hover:bg-white/30">
              <Image 
                src="/images/right-arrow.svg" 
                alt="Arrow right" 
                width={6}
                height={6}
                className="h-3 w-3"
              />
            </div>
          </div>
        </motion.button>
      </div>
    </motion.div>
  );
}
