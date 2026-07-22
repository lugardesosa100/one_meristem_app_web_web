"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Eye, EyeOff, ArrowDownLeft, Plus, FileText, Users } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import {
  contentFadeIn,
  staggerChildren,
  transactionRowVariant,
} from "@/components/dashboard/animation-variants";
import { assetDataByCurrency, type CurrencyCode } from "@/components/dashboard/trustees";
import { OnboardingBanner, useOnboardingBannerVisible } from "@/components/dashboard/onboarding-banner";
import { BannersLayout, BannerItem } from "@/components/dashboard/banners-layout";

const CURRENCY_PILLS: { code: CurrencyCode; label: string; flag: string; symbol: string }[] = [
  { code: "NGN", label: "NGN", flag: "🇳🇬", symbol: "₦" },
  { code: "USD", label: "USD", flag: "🇺🇸", symbol: "$" },
  { code: "GBP", label: "GBP", flag: "🇬🇧", symbol: "£" },
];

type ActivityType = "deposit" | "document";

interface Activity {
  id: string;
  date: Date;
  description: string;
  type: ActivityType;
}

const recentActivities: Activity[] = [
  {
    id: "1",
    date: new Date("2025-08-26T00:00:00"),
    description: "₦500,000 added to Living Trust",
    type: "deposit",
  },
  {
    id: "2",
    date: new Date("2025-08-26T00:00:00"),
    description: "Will uploaded for Testamentary Trust",
    type: "document",
  },
  {
    id: "3",
    date: new Date("2025-06-22T00:00:00"),
    description: "₦86,040,070 added to Living Trust",
    type: "deposit",
  },
];

function ActivityIcon({ type }: { type: ActivityType }) {
  const Icon = type === "deposit" ? ArrowDownLeft : Plus;
  return (
    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-msbl-green-50 text-msbl-green-750 dark:bg-msbl-green/15 dark:text-msbl-green">
      <Icon className="size-4" />
    </div>
  );
}

export function TrusteesHomeContent() {
  const router = useRouter();
  const [isBalanceVisible, setIsBalanceVisible] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");
  const showOnboardingBanner = useOnboardingBannerVisible();

  const currentCurrencyData = assetDataByCurrency[currency];
  const currentPill = CURRENCY_PILLS.find((pill) => pill.code === currency)!;
  // Only NGN has real portfolio data for now; other currencies show a placeholder until that data is available.
  const displayValue = currency === "NGN" ? currentCurrencyData.totalValue : 0;

  const formatBalance = (amount: number) =>
    new Intl.NumberFormat("en-NG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <motion.div
      className="space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      {showOnboardingBanner && (
        <motion.div variants={contentFadeIn}>
          <BannersLayout>
            <BannerItem>
              <OnboardingBanner />
            </BannerItem>
          </BannersLayout>
        </motion.div>
      )}

      <motion.div variants={contentFadeIn} className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-meristem-grey-500 dark:text-meristem-grey-300">Total Asset Value</span>
          <button
            onClick={() => setIsBalanceVisible(!isBalanceVisible)}
            className="text-meristem-grey-400 transition-colors hover:text-meristem-grey-600 dark:text-dark-200 dark:hover:text-white"
            aria-label={isBalanceVisible ? "Hide balance" : "Show balance"}
          >
            {isBalanceVisible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
          </button>
        </div>
        <div className="flex items-center gap-2">
          {CURRENCY_PILLS.map((pill) => (
            <button
              key={pill.code}
              type="button"
              onClick={() => setCurrency(pill.code)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                currency === pill.code
                  ? "border-meristem-grey-200 text-meristem-grey-700 dark:border-dark-400 dark:text-white"
                  : "border-meristem-grey-150 text-meristem-grey-500 dark:border-dark-500 dark:text-meristem-grey-300"
              )}
              style={currency === pill.code ? { backgroundColor: "#F7F7F7" } : undefined}
            >
              <span>{pill.flag}</span>
              {pill.label}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <span className="text-2xl font-semibold text-meristem-grey-700 dark:text-white lg:text-3xl">
          {isBalanceVisible ? (
            `${currentPill.symbol}${formatBalance(displayValue)}`
          ) : (
            <span className="inline-flex items-center gap-1.5 align-middle">
              {"••••••".split("").map((_, idx) => (
                <span key={idx} className="inline-block size-2 rounded-full bg-meristem-grey-700 dark:bg-white" />
              ))}
            </span>
          )}
        </span>
        <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">As of 8th Mar 2026</p>
      </motion.div>

      <motion.div
        variants={contentFadeIn}
        className="grid grid-cols-2 divide-x divide-meristem-grey-150 overflow-hidden rounded-xl border border-meristem-grey-150 dark:divide-dark-500 dark:border-dark-500"
      >
        <button
          type="button"
          onClick={() => router.push("/trustees/assets")}
          className="flex flex-col items-center gap-2 py-5 transition-colors hover:bg-meristem-grey-75 dark:hover:bg-dark-600"
        >
          <div className="flex size-9 items-center justify-center rounded-lg bg-meristem-grey-75 text-meristem-grey-600 dark:bg-dark-600 dark:text-dark-100">
            <FileText className="size-5" />
          </div>
          <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">Assets</span>
        </button>
        <button
          type="button"
          onClick={() => router.push("/trustees/beneficiaries")}
          className="flex flex-col items-center gap-2 py-5 transition-colors hover:bg-meristem-grey-75 dark:hover:bg-dark-600"
        >
          <div className="flex size-9 items-center justify-center rounded-lg bg-meristem-grey-75 text-meristem-grey-600 dark:bg-dark-600 dark:text-dark-100">
            <Users className="size-5" />
          </div>
          <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">Beneficiaries</span>
        </button>
      </motion.div>

      <motion.div variants={contentFadeIn} className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-normal text-meristem-grey-650 dark:text-white">Recent Activities</h2>
          <button className="text-sm font-medium text-meristem-grey-650 underline dark:text-msbl-green">
            View All
          </button>
        </div>

        <div className="divide-y divide-meristem-grey-150 dark:divide-dark-500">
          {recentActivities.map((activity, index) => (
            <motion.div
              key={activity.id}
              variants={transactionRowVariant}
              initial="initial"
              animate="animate"
              custom={index}
              className="flex items-center gap-3 py-3.5"
            >
              <ActivityIcon type={activity.type} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-meristem-grey-700 dark:text-white">
                  {activity.description}
                </p>
                <p className="text-xs text-meristem-grey-400 dark:text-dark-200">
                  {format(activity.date, "MMMM d, yyyy")}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
