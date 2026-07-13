"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { PageBackHeader } from "@/components/dashboard/offers/page-back-header";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";
import type { CurrencyCode } from "@/components/dashboard/trustees/types";

const CURRENCY_PILLS: { code: CurrencyCode; label: string; flag: string }[] = [
  { code: "NGN", label: "NGN", flag: "🇳🇬" },
  { code: "USD", label: "USD", flag: "🇺🇸" },
  { code: "GBP", label: "GBP", flag: "🇬🇧" },
];

const ASSET_BREAKDOWN = [
  { name: "Pension", value: 1_002_000_000, color: "#e0a51e" },
  { name: "Money market", value: 49_285_200.98, color: "#3a8fd9" },
  { name: "Personal Assets", value: 230_002_000.9, color: "#c23a8f" },
];

export function TrusteesAssetsOverviewContent() {
  const router = useRouter();
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");
  const [isBalanceVisible, setIsBalanceVisible] = useState(false);

  const totalValue = ASSET_BREAKDOWN.reduce((sum, item) => sum + item.value, 0);

  const formatAmount = (amount: number) =>
    new Intl.NumberFormat("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);

  return (
    <motion.div
      className="mx-auto w-full max-w-lg space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBackHeader title="Assets" fallbackHref="/trustees" />
      </motion.div>

      <motion.div variants={contentFadeIn} className="rounded-2xl border-2 border-meristem-grey-150 bg-meristem-grey-75 p-6 dark:border-dark-400 dark:bg-dark-700">
        <p className="text-center text-sm text-meristem-grey-500 dark:text-dark-200">Total Asset value</p>

        <div className="mt-3 flex items-center justify-center gap-2">
          {CURRENCY_PILLS.map((pill) => (
            <button
              key={pill.code}
              type="button"
              onClick={() => setCurrency(pill.code)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                currency === pill.code
                  ? "border-msbl-green-750 bg-msbl-green-25 text-msbl-green-750 dark:border-msbl-green dark:bg-msbl-green/10 dark:text-msbl-green"
                  : "border-meristem-grey-150 bg-white text-meristem-grey-500 dark:border-dark-500 dark:bg-dark-700 dark:text-dark-200"
              )}
            >
              <span>{pill.flag}</span>
              {pill.label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-center gap-2">
          <span className="text-2xl font-semibold text-meristem-grey-700 dark:text-white">
            {isBalanceVisible ? (
              `₦${formatAmount(totalValue)}`
            ) : (
              <span className="inline-flex items-center gap-1.5 align-middle">
                {"••••••".split("").map((_, idx) => (
                  <span key={idx} className="inline-block size-2 rounded-full bg-meristem-grey-700 dark:bg-white" />
                ))}
              </span>
            )}
          </span>
          <button
            onClick={() => setIsBalanceVisible(!isBalanceVisible)}
            className="text-meristem-grey-400 transition-colors hover:text-meristem-grey-600 dark:text-dark-200 dark:hover:text-white"
            aria-label={isBalanceVisible ? "Hide balance" : "Show balance"}
          >
            {isBalanceVisible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
          </button>
        </div>

        <div className="mx-auto mt-6 size-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={ASSET_BREAKDOWN}
                cx="50%"
                cy="50%"
                innerRadius="55%"
                outerRadius="100%"
                paddingAngle={2}
                dataKey="value"
                stroke="none"
              >
                {ASSET_BREAKDOWN.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div variants={contentFadeIn} className="divide-y border rounded-lg divide-meristem-grey-150 dark:divide-dark-500">
        {ASSET_BREAKDOWN.map((item) => (
          <div key={item.name} className="flex px-3 items-center justify-between py-3.5">
            <span className="flex items-center gap-2 text-sm text-meristem-grey-600 dark:text-dark-100">
              {item.name}
              <span className="size-2 rounded-full" style={{ backgroundColor: item.color }} />
            </span>
            <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">
              ₦{formatAmount(item.value)}
            </span>
          </div>
        ))}
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <button
          type="button"
          onClick={() => router.push("/trustees/assets/add")}
          className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white transition-colors hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
        >
          + Add Asset
        </button>
      </motion.div>
    </motion.div>
  );
}
