"use client";

import { useCallback, useState } from "react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Plus,
  Minus,
  ArrowUpRight,
  ArrowDownLeft,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { InvestmentPlan } from "@/lib/types/wealth";

/* ── Mock data (replace with real API calls later) ── */

interface InterestEarning {
  date: string;
  amount: number;
}

interface TransactionItem {
  id: string;
  title: string;
  date: string;
  amount: number;
  status: "Successful" | "Pending" | "Failed";
  type: "credit" | "debit";
}

const MOCK_INTEREST_EARNINGS: InterestEarning[] = [
  { date: "February 5th, 2025", amount: 1200.24 },
  { date: "February 4th, 2025", amount: 1100.29 },
  { date: "February 3rd, 2025", amount: 12005.91 },
  { date: "February 2nd, 2025", amount: 1000.47 },
  { date: "February 1st, 2025", amount: 1100.16 },
];

const MOCK_TRANSACTIONS: TransactionItem[] = [
  {
    id: "1",
    title: "Money Market Fund Top-up",
    date: "August 26, 2025",
    amount: 500000,
    status: "Successful",
    type: "credit",
  },
  {
    id: "2",
    title: "Q4 MMF Dividend Reinvestment",
    date: "July 10, 2025",
    amount: 3000.54,
    status: "Successful",
    type: "debit",
  },
  {
    id: "3",
    title: "Money Market Fund Booking",
    date: "July 1, 2025",
    amount: 300000.54,
    status: "Successful",
    type: "credit",
  },
];

const MOCK_BALANCE = 20983.24;
const MOCK_GAIN = 4293.3;
const MOCK_GAIN_DAYS = 10;

/* ── Helpers ── */

function formatMoney(n: number): string {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatCompact(n: number): string {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

/* ── Component ── */

interface MwmlSubscribedPlanSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan: InvestmentPlan;
}

export function MwmlSubscribedPlanSheet({
  open,
  onOpenChange,
  plan,
}: MwmlSubscribedPlanSheetProps) {
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [autoInvestEnabled, setAutoInvestEnabled] = useState(true);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      onOpenChange(next);
    },
    [onOpenChange],
  );

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className={cn(
          "z-60 gap-0 p-0 shadow-lg",
          "rounded-tl-[32px] border-meristem-grey-150 bg-white dark:border-dark-300 dark:bg-dark-800",
          "h-full w-[min(100vw,484px)]! max-w-[min(100vw,484px)]! lg:w-[484px]! lg:min-w-[484px]! lg:max-w-[484px]!",
        )}
        aria-describedby={undefined}
      >
        <SheetTitle className="sr-only">
          {plan.name} — Portfolio
        </SheetTitle>

        <div className="flex h-full min-h-0 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-10 pt-8">
            {/* Back button */}
            <button
              type="button"
              onClick={() => handleOpenChange(false)}
              className={cn(
                "flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
                "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
              )}
              aria-label="Back"
            >
              <ArrowLeft className="size-5 text-meristem-grey-650 dark:text-dark-100" />
            </button>

            {/* Product name */}
            <h2 className="mt-8 font-sans text-2xl font-medium leading-none text-meristem-grey-650 dark:text-dark-100">
              {plan.name}
            </h2>

            {/* Balance */}
            <div className="mt-6 flex items-center gap-2.5">
              <span className="font-sans text-[28px] font-semibold leading-none tabular-nums text-meristem-grey-650 dark:text-dark-100">
                {balanceVisible ? `₦${formatMoney(MOCK_BALANCE)}` : "••••••••"}
              </span>
              <button
                type="button"
                onClick={() => setBalanceVisible((v) => !v)}
                className="flex items-center justify-center text-meristem-grey-425 transition-colors hover:text-meristem-grey-650 dark:text-dark-300 dark:hover:text-dark-100"
                aria-label={balanceVisible ? "Hide balance" : "Show balance"}
              >
                {balanceVisible ? (
                  <Eye className="size-5" strokeWidth={1.5} />
                ) : (
                  <EyeOff className="size-5" strokeWidth={1.5} />
                )}
              </button>
            </div>

            {/* Gain indicator */}
            <p className="mt-1.5 font-sans text-sm font-normal text-msbl-green-850 dark:text-msbl-green-300">
              +₦{formatMoney(MOCK_GAIN)} in {MOCK_GAIN_DAYS} days
            </p>

            {/* Action buttons */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                className={cn(
                  "flex h-[48px] items-center justify-center gap-2 rounded-[40px] border border-meristem-grey-150 bg-white font-sans text-sm font-medium text-meristem-grey-650 transition-colors",
                  "hover:bg-meristem-grey-75 dark:border-dark-500 dark:bg-dark-700 dark:text-dark-100 dark:hover:bg-dark-550",
                )}
              >
                <Plus className="size-4" strokeWidth={2} />
                Buy More
              </button>
              <button
                type="button"
                className={cn(
                  "flex h-[48px] items-center justify-center gap-2 rounded-[40px] border border-meristem-grey-150 bg-white font-sans text-sm font-medium text-meristem-grey-650 transition-colors",
                  "hover:bg-meristem-grey-75 dark:border-dark-500 dark:bg-dark-700 dark:text-dark-100 dark:hover:bg-dark-550",
                )}
              >
                <Minus className="size-4" strokeWidth={2} />
                Redeem
              </button>
            </div>

            {/* AutoInvest card */}
            <div
              className={cn(
                "mt-6 rounded-xl bg-[#F5F0F6] px-4 py-4 dark:bg-dark-550",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-sans text-sm font-semibold text-meristem-grey-650 dark:text-dark-100">
                    AutoInvest enabled
                  </p>
                  <p className="mt-1 font-sans text-xs font-light leading-relaxed text-meristem-grey-425 dark:text-dark-200">
                    Your next auto investment is set for Thursday 14th of
                    August, 2025 by 4:00 PM
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoInvestEnabled}
                  onClick={() => setAutoInvestEnabled((v) => !v)}
                  className={cn(
                    "relative mt-0.5 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors",
                    autoInvestEnabled
                      ? "bg-[var(--color-mwml-purple-900,#7C3CF0)]"
                      : "bg-meristem-grey-200 dark:bg-dark-500",
                  )}
                >
                  <span
                    className={cn(
                      "pointer-events-none inline-block size-5 rounded-full bg-white shadow-sm transition-transform",
                      autoInvestEnabled
                        ? "translate-x-[22px]"
                        : "translate-x-[2px]",
                    )}
                  />
                </button>
              </div>
              <button
                type="button"
                className="mt-2 font-sans text-xs font-medium text-[#7C3CF0] dark:text-violet-400"
              >
                Update Settings
              </button>
            </div>

            {/* Interest Earnings */}
            <div className="mt-8">
              <div className="flex items-center justify-between">
                <h3 className="font-sans text-base font-semibold text-meristem-grey-650 dark:text-dark-100">
                  Interest Earnings
                </h3>
                <button
                  type="button"
                  className="font-sans text-xs font-medium text-meristem-grey-425 transition-colors hover:text-meristem-grey-650 dark:text-dark-200 dark:hover:text-dark-100"
                >
                  View All
                </button>
              </div>

              <div className="mt-4 space-y-0">
                {MOCK_INTEREST_EARNINGS.map((item) => (
                  <div
                    key={item.date}
                    className={cn(
                      "flex items-center justify-between py-3.5",
                      "border-b border-meristem-grey-150 last:border-b-0 dark:border-dark-500",
                    )}
                  >
                    <span className="font-sans text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                      {item.date}
                    </span>
                    <span className="font-sans text-sm font-normal tabular-nums text-msbl-green-850 dark:text-msbl-green-300">
                      +₦ {formatMoney(item.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Transaction History */}
            <div className="mt-8">
              <div className="flex items-center justify-between">
                <h3 className="font-sans text-base font-semibold text-meristem-grey-650 dark:text-dark-100">
                  Transaction History
                </h3>
                <button
                  type="button"
                  className="font-sans text-xs font-medium text-meristem-grey-425 transition-colors hover:text-meristem-grey-650 dark:text-dark-200 dark:hover:text-dark-100"
                >
                  View All
                </button>
              </div>

              <div className="mt-4 space-y-0">
                {MOCK_TRANSACTIONS.map((txn) => (
                  <div
                    key={txn.id}
                    className={cn(
                      "flex items-center gap-3 py-3.5",
                      "border-b border-meristem-grey-150 last:border-b-0 dark:border-dark-500",
                    )}
                  >
                    {/* Icon */}
                    <div
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-full",
                        txn.type === "credit"
                          ? "bg-msbl-green-850/10 dark:bg-msbl-green-300/10"
                          : "bg-red-500/10 dark:bg-red-400/10",
                      )}
                    >
                      {txn.type === "credit" ? (
                        <ArrowDownLeft
                          className="size-4 text-msbl-green-850 dark:text-msbl-green-300"
                          strokeWidth={2}
                        />
                      ) : (
                        <ArrowUpRight
                          className="size-4 text-red-500 dark:text-red-400"
                          strokeWidth={2}
                        />
                      )}
                    </div>

                    {/* Details */}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-sans text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
                        {txn.title}
                      </p>
                      <p className="mt-0.5 font-sans text-xs font-light text-meristem-grey-425 dark:text-dark-200">
                        {txn.date}
                      </p>
                    </div>

                    {/* Amount & Status */}
                    <div className="shrink-0 text-right">
                      <p className="font-sans text-sm font-normal tabular-nums text-meristem-grey-650 dark:text-dark-100">
                        {formatCompact(txn.amount)}
                      </p>
                      <p
                        className={cn(
                          "mt-0.5 font-sans text-xs font-normal",
                          txn.status === "Successful" &&
                            "text-msbl-green-850 dark:text-msbl-green-300",
                          txn.status === "Pending" &&
                            "text-amber-500 dark:text-amber-400",
                          txn.status === "Failed" &&
                            "text-red-500 dark:text-red-400",
                        )}
                      >
                        {txn.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
