"use client";

import { motion } from "motion/react";
import { Clock, TrendingUp, AlertCircle } from "lucide-react";
import { useSubsidiary } from "@/components/providers/subsidiary-provider";

interface RatesCardProps {
  fundName: string;
  tenor: string;
  rate: string;
  riskLevel: "Low" | "Medium" | "High";
  onClick?: () => void;
  className?: string;
}

export function RatesCard({
  fundName,
  tenor,
  rate,
  riskLevel,
  onClick,
  className = "",
}: RatesCardProps) {
  const getRiskColor = (level: string): { text: string; bg: string } => {
    switch (level) {
      case "Low":
        return { text: "text-green-600", bg: "bg-green-500/10" };
      case "Medium":
        return { text: "text-amber-600", bg: "bg-amber-500/10" };
      case "High":
        return { text: "text-red-600", bg: "bg-red-500/10" };
      default:
        return { text: "text-slate-600", bg: "bg-slate-500/10" };
    }
  };

  const riskColor = getRiskColor(riskLevel);

  return (
    <motion.div
      onClick={onClick}
      className={`group cursor-pointer rounded-2xl border border-[var(--subsidiary-100)] bg-[var(--subsidiary-50)] p-5 shadow-sm transition-all sm:p-6 ${className}`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header with Fund Name and Icon */}
      <div className="mb-5 flex items-center gap-3 sm:mb-6 sm:gap-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--subsidiary-primary)]/10 sm:h-10 sm:w-10">
          <svg
            className="h-5 w-5 text-[var(--subsidiary-primary)] sm:h-6 sm:w-6"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" />
          </svg>
        </div>
        <h3 className="text-sm font-semibold text-[var(--subsidiary-700)] sm:text-base">
          {fundName}
        </h3>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {/* Tenor */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[var(--subsidiary-500)] sm:h-4 sm:w-4" />
            <span className="text-xs text-[var(--subsidiary-500)] sm:text-sm">
              Tenor
            </span>
          </div>
          <p className="text-sm font-semibold text-[var(--subsidiary-700)] sm:text-base">
            {tenor}
          </p>
        </div>

        {/* Rate */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-[var(--subsidiary-500)] sm:h-4 sm:w-4" />
            <span className="text-xs text-[var(--subsidiary-500)] sm:text-sm">
              Rate
            </span>
          </div>
          <p className="text-sm font-semibold text-[var(--subsidiary-700)] sm:text-base">
            {rate}
          </p>
        </div>

        {/* Risk Level */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <AlertCircle className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${riskColor.text}`} />
            <span className="text-xs text-[var(--subsidiary-500)] sm:text-sm">
              Risk Level
            </span>
          </div>
          <p className={`text-sm font-semibold sm:text-base ${riskColor.text}`}>
            {riskLevel}
          </p>
        </div>
      </div>

      {/* Pagination Indicator */}
      <div className="mt-4 flex justify-center gap-1 sm:mt-5">
        <div className="h-1 w-1.5 rounded-full bg-[var(--subsidiary-primary)]" />
        <div className="h-1 w-1 rounded-full bg-[var(--subsidiary-200)]" />
        <div className="h-1 w-1 rounded-full bg-[var(--subsidiary-200)]" />
      </div>
    </motion.div>
  );
}
