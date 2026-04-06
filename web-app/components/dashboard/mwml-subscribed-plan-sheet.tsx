"use client";

import { useCallback, useMemo, useState } from "react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Plus,
  Minus,
  Loader2,
} from "lucide-react";
import {
  SideDialog,
  SideDialogContent,
} from "@/components/ui/side-dialog";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";
import { TransactionHistory } from "@/components/dashboard/wealth/transaction-history";
import { MwmlRedemptionDialog } from "@/components/dashboard/mwml-redemption-dialog";
import { useInvestmentTransactions } from "@/hooks/use-wealth";
import type { InvestmentDetailData, InvestmentTransaction } from "@/lib/types/wealth";

/* ── Helpers ── */

function formatMoney(n: number): string {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Returns true for mutual-fund-style products that show Interest Earnings instead of Investment Details */
function isMutualFundType(type: string): boolean {
  const t = type.toLowerCase();
  return t.includes("mutual") || t.includes("fund") || t.includes("mmf");
}

/** Map API transactions to the shape TransactionHistory expects */
function mapTransactions(items: InvestmentTransaction[]) {
  return items.map((tx, i) => {
    const isCredit = tx.transactionType?.toLowerCase() === "credit" ||
      tx.transactionAmount >= 0;
    return {
      id: tx.transactionReference || String(i),
      date: tx.transactionDate,
      time: "",
      description: tx.transactionDescription,
      amount: Math.abs(tx.transactionAmount).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      currency: "₦",
      status: "Successful" as const,
      type: isCredit ? ("credit" as const) : ("debit" as const),
    };
  });
}

const INITIAL_TX_COUNT = 3;

/* ── Component ── */

interface MwmlSubscribedPlanSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  detail: InvestmentDetailData | null;
  isLoading?: boolean;
}

export function MwmlSubscribedPlanSheet({
  open,
  onOpenChange,
  detail,
  isLoading,
}: MwmlSubscribedPlanSheetProps) {
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [autoInvestEnabled, setAutoInvestEnabled] = useState(true);
  const [showAllTxns, setShowAllTxns] = useState(false);
  const [redeemOpen, setRedeemOpen] = useState(false);

  // Fetch transactions for this placement (dynamic endpoint based on product type)
  const { data: txnResponse, isLoading: txnLoading } = useInvestmentTransactions(
    open && detail ? detail.placementId : null,
    detail?.type ?? null,
  );

  const allTransactions = useMemo(
    () => mapTransactions(txnResponse?.data ?? []),
    [txnResponse],
  );
  const visibleTransactions = showAllTxns
    ? allTransactions
    : allTransactions.slice(0, INITIAL_TX_COUNT);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) setShowAllTxns(false);
      onOpenChange(next);
    },
    [onOpenChange],
  );

  return (
    <>
    <SideDialog open={open} onOpenChange={handleOpenChange}>
      <SideDialogContent
        className="sm:max-w-[484px]"
      >
        <DialogPrimitive.Title className="sr-only">
          {detail?.productDescription ?? "Investment"} — Portfolio
        </DialogPrimitive.Title>

        <div className="flex h-full min-h-0 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-10 pt-8 sm:px-6">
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

            {isLoading || !detail ? (
              <div className="flex min-h-[200px] items-center justify-center">
                <Loader2 className="size-6 animate-spin text-meristem-grey-425" />
              </div>
            ) : (
            <>
            {/* Product name */}
            <h2 className="mt-8 font-sans text-2xl font-medium leading-none text-meristem-grey-650 dark:text-dark-100">
              {detail.productDescription}
            </h2>

            {/* Balance */}
            <div className="mt-6 flex items-center gap-2.5">
              <span className="font-sans text-[28px] font-semibold leading-none tabular-nums text-meristem-grey-650 dark:text-dark-100">
                {balanceVisible ? `₦${formatMoney(detail.currentBalanceAmount)}` : "••••••••"}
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
              +₦{formatMoney(detail.accruedInterestAmount)} &middot; {detail.interestRate}% rate
            </p>

            {/* Action buttons */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!detail.actions.canFundActive}
                className={cn(
                  "flex h-[48px] items-center justify-center gap-2 rounded-[40px] border border-meristem-grey-150 bg-white font-sans text-sm font-medium text-meristem-grey-650 transition-colors",
                  detail.actions.canFundActive
                    ? "hover:bg-meristem-grey-75 dark:border-dark-500 dark:bg-dark-700 dark:text-dark-100 dark:hover:bg-dark-550"
                    : "cursor-not-allowed opacity-40",
                )}
              >
                <Plus className="size-4" strokeWidth={2} />
                Buy More
              </button>
              <button
                type="button"
                disabled={!detail.actions.canWithdrawActive}
                onClick={() => setRedeemOpen(true)}
                className={cn(
                  "flex h-[48px] items-center justify-center gap-2 rounded-[40px] border border-meristem-grey-150 bg-white font-sans text-sm font-medium text-meristem-grey-650 transition-colors",
                  detail.actions.canWithdrawActive
                    ? "hover:bg-meristem-grey-75 dark:border-dark-500 dark:bg-dark-700 dark:text-dark-100 dark:hover:bg-dark-550"
                    : "cursor-not-allowed opacity-40",
                )}
              >
                <Minus className="size-4" strokeWidth={2} />
                Redeem
              </button>
            </div>

            {/* Penalty warnings */}
            {(detail.actions.penaltyOnEarlyWithdrawal || detail.actions.penaltyOnInterest) && (
              <ul className="mt-3 list-disc space-y-1 pl-4">
                {detail.actions.penaltyOnEarlyWithdrawal && (
                  <li className="font-sans text-xs font-light text-red-500 dark:text-red-400">
                    Early withdrawal attracts a penalty of {detail.preLiquidationPenaltyRate}%
                  </li>
                )}
                {detail.actions.penaltyOnInterest && (
                  <li className="font-sans text-xs font-light text-red-500 dark:text-red-400">
                    Penalty on interest applies to this investment
                  </li>
                )}
              </ul>
            )}

            {/* AutoInvest card — only shown when recurring debits are supported */}
            {detail.actions.canSetupRecurringDebits && (
            <div
              className={cn(
                "mt-6 rounded-xl bg-mwml-purple-50 px-4 py-4 dark:bg-dark-550",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-sans text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
                    AutoInvest enabled
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-3">
                    <p className="font-sans text-xs font-light leading-relaxed text-meristem-grey-425 dark:text-dark-200">
                      Your next auto investment is set for Thursday 14th of
                      August, 2025 by 4:00 PM
                    </p>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={autoInvestEnabled}
                      onClick={() => setAutoInvestEnabled((v) => !v)}
                      className={cn(
                        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors",
                        autoInvestEnabled
                          ? "bg-[var(--color-mwml-purple-850,#7C3CF0)]"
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
                </div>
              </div>
              <button
                type="button"
                className="mt-2 font-sans underline text-xs font-normal text-meristem-grey-425 dark:text-violet-400"
              >
                Update Settings
              </button>
            </div>
            )}

            {/* Interest Earnings (mutual funds) or Investment Details (fixed-term) */}
            {isMutualFundType(detail.type) ? (
              <div className="mt-8">
                <div className="flex items-center justify-between">
                  <h3 className="font-sans text-base font-semibold text-meristem-grey-650 dark:text-dark-100">
                    Interest Earnings
                  </h3>
                  {(txnResponse?.data ?? []).length > 5 && (
                    <button
                      type="button"
                      className="font-sans text-xs font-medium text-meristem-grey-425 transition-colors hover:text-meristem-grey-650 dark:text-dark-200 dark:hover:text-dark-100"
                    >
                      View All
                    </button>
                  )}
                </div>

                {txnLoading ? (
                  <div className="flex min-h-[80px] items-center justify-center">
                    <Loader2 className="size-5 animate-spin text-meristem-grey-425" />
                  </div>
                ) : (
                <div className="mt-4 space-y-0 overflow-hidden rounded-xl border border-meristem-grey-150 px-4 dark:border-dark-500">
                  {(txnResponse?.data ?? []).slice(0, 5).map((item, i) => (
                    <div
                      key={item.transactionReference || i}
                      className={cn(
                        "flex items-center justify-between py-3.5",
                        "border-b border-meristem-grey-150 last:border-b-0 dark:border-dark-500",
                      )}
                    >
                      <span className="font-sans text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                        {item.transactionDate}
                      </span>
                      <span className="font-sans text-sm font-normal tabular-nums text-msbl-green-850 dark:text-msbl-green-300">
                        +₦{formatMoney(Math.abs(item.transactionAmount))}
                      </span>
                    </div>
                  ))}
                  {(txnResponse?.data ?? []).length === 0 && (
                    <p className="py-4 text-center text-sm text-meristem-grey-425 dark:text-dark-200">
                      No interest earnings yet
                    </p>
                  )}
                </div>
                )}
              </div>
            ) : (
              <div className="mt-8">
                <h3 className="font-sans text-base font-semibold text-meristem-grey-650 dark:text-dark-100">
                  Investment Details
                </h3>

                <div className="mt-4 overflow-hidden rounded-xl border border-meristem-grey-150 px-4 dark:border-dark-500">
                  {[
                    { label: "Investment Amount", value: `₦${formatMoney(detail.investmentAmount)}` },
                    { label: "Interest Rate", value: `${detail.interestRate}%` },
                    { label: "Tenor", value: `${detail.tenorDays} days` },
                    { label: "Days to Maturity", value: `${detail.daysToMaturity}` },
                    { label: "Maturity Date", value: detail.maturityDate },
                    { label: "Effective Date", value: detail.effectiveDate },
                    { label: "Expected Net Interest", value: `₦${formatMoney(detail.expectedNetInterestAmount)}` },
                    { label: "Expected Gross Interest", value: `₦${formatMoney(detail.expectedGrossInterestAmount)}` },
                    { label: "Accrued Interest", value: `₦${formatMoney(detail.accruedInterestAmount)}` },
                    { label: "Total Interest Paid", value: `₦${formatMoney(detail.totalInterestPaidAmount)}` },
                    { label: "Total Tax Paid", value: `₦${formatMoney(detail.totalTaxPaidAmount)}` },
                    { label: "Pre-Liquidation Penalty Rate", value: `${detail.preLiquidationPenaltyRate}%` },
                    { label: "Status", value: detail.status },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className={cn(
                        "flex items-center justify-between py-3.5",
                        "border-b border-meristem-grey-150 last:border-b-0 dark:border-dark-500",
                      )}
                    >
                      <span className="font-sans text-sm font-light text-meristem-grey-425 dark:text-dark-200">
                        {row.label}
                      </span>
                      <span className="font-sans text-sm font-normal tabular-nums text-meristem-grey-650 dark:text-dark-100">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Transaction History */}
            <div className="mt-8">
              {txnLoading ? (
                <div className="flex min-h-[80px] items-center justify-center">
                  <Loader2 className="size-5 animate-spin text-meristem-grey-425" />
                </div>
              ) : (
                <TransactionHistory
                  transactions={visibleTransactions}
                  forceMobile
                  onViewAll={
                    allTransactions.length > INITIAL_TX_COUNT && !showAllTxns
                      ? () => setShowAllTxns(true)
                      : undefined
                  }
                />
              )}
            </div>
            </>
            )}
          </div>
        </div>
      </SideDialogContent>
    </SideDialog>

    {/* Redemption dialog */}
    {detail && (
      <MwmlRedemptionDialog
        open={redeemOpen}
        onOpenChange={setRedeemOpen}
        detail={detail}
      />
    )}
    </>
  );
}
