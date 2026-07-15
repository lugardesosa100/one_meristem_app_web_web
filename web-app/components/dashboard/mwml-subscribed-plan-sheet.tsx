"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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
import { toast } from "sonner";
import { TransactionHistory } from "@/components/dashboard/wealth/transaction-history";
import { MwmlRedemptionDialog } from "@/components/dashboard/mwml-redemption-dialog";
import { TopupDialog } from "@/components/dashboard/topup-dialog";
import { useInvestmentTransactions, useFundTransactions, useMoneyMarketFundTopUp, useFixedIncomeFundTopUp, useFundEarnings } from "@/hooks/use-wealth";
import { useWalletStore } from "@/store";
import { handleApiError } from "@/lib/axios";
import type { InvestmentDetailData, InvestmentTransaction, FundTransaction } from "@/lib/types/wealth";

/* ── Helpers ── */

function formatMoney(n: number): string {
  return (n ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function isMutualFundType(type: string): boolean {
  const t = type.toLowerCase();
  return (
    t.includes("money") || t.includes("mmf") || t.includes("mutual") ||
    t.includes("equity") ||
    (t.includes("fixed") && t.includes("income"))
  );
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

function mapFundTransactions(items: FundTransaction[]) {
  return items.map((tx, i) => {
    const isCredit = (tx.creditQuantity ?? 0) > 0 ||
      tx.transactionType?.toLowerCase() === "credit";
    return {
      id: tx.transactionReference || String(i),
      date: tx.effectiveDate || tx.balanceDate || "",
      time: "",
      description: tx.transactionDescription || tx.accountDescription || "",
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

/** Resolve the product category from detail.type for topup routing */
function resolveTopUpCategory(type: string): "money-market" | "fixed-income" | "unsupported" {
  const t = type.toLowerCase();
  if (t.includes("money") || t.includes("mmf") || t.includes("mutual")) return "money-market";
  if (t.includes("fixed") && t.includes("income")) return "fixed-income";
  if (t.includes("equity")) return "fixed-income"; // equity uses units like fixed-income
  return "unsupported";
}

/* ── Component ── */

interface MwmlSubscribedPlanSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  detail: InvestmentDetailData | null;
  isLoading?: boolean;
  customerId?: string | null;
}

export function MwmlSubscribedPlanSheet({
  open,
  onOpenChange,
  detail,
  isLoading,
  customerId,
}: MwmlSubscribedPlanSheetProps) {
  const router = useRouter();
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [autoInvestEnabled, setAutoInvestEnabled] = useState(true);
  const [showAllTxns, setShowAllTxns] = useState(false);
  const [showAllDetails, setShowAllDetails] = useState(false);
  const [redeemOpen, setRedeemOpen] = useState(false);

  // Buy More state
  const [buyMoreOpen, setBuyMoreOpen] = useState(false);
  const [buyMoreSubmitting, setBuyMoreSubmitting] = useState(false);
  const [buyMoreSuccess, setBuyMoreSuccess] = useState(false);

  const { availableBalance } = useWalletStore();
  const { mutate: topUpMMF } = useMoneyMarketFundTopUp();
  const { mutate: topUpFIF } = useFixedIncomeFundTopUp();

  const navPerUnit = useMemo(() => {
    if (!detail) return 0;
    return detail.interestRate > 0 ? detail.interestRate : 1;
  }, [detail]);

  const handleBuyMoreOpen = useCallback(() => {
    setBuyMoreSuccess(false);
    setBuyMoreSubmitting(false);
    setBuyMoreOpen(true);
  }, []);

  const handleTopUpConfirm = useCallback((amount: number) => {
    if (!detail) return;
    const category = resolveTopUpCategory(detail.type);

    setBuyMoreSubmitting(true);

    if (category === "money-market") {
      topUpMMF(
        { fundId: detail.fundId, amount },
        {
          onSuccess: () => { setBuyMoreSubmitting(false); setBuyMoreSuccess(true); },
          onError: (error) => {
            const apiError = handleApiError(error);
            toast.error(apiError.message);
            setBuyMoreSubmitting(false);
          },
        },
      );
    } else if (category === "fixed-income") {
      const units = navPerUnit > 0 ? amount / navPerUnit : 0;
      topUpFIF(
        { fundId: detail.fundId, units },
        {
          onSuccess: () => { setBuyMoreSubmitting(false); setBuyMoreSuccess(true); },
          onError: (error) => {
            const apiError = handleApiError(error);
            toast.error(apiError.message);
            setBuyMoreSubmitting(false);
          },
        },
      );
    } else {
      toast.info("Top-up is not yet available for this investment type.");
      setBuyMoreSubmitting(false);
    }
  }, [detail, navPerUnit, topUpMMF, topUpFIF]);

  const topupPreviewRows = useCallback((amount: number) => {
    if (!detail) return [];
    const units = navPerUnit > 0 ? amount / navPerUnit : 0;
    return [
      { label: "Fund Name", value: detail.fundDescription || detail.productDescription },
      { label: "Units", value: units.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 4 }) },
      { label: "Price Per Unit", value: `\u20a6 ${navPerUnit.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 2 })}` },
      { label: "Amount", value: `\u20a6 ${formatMoney(amount)}` },
    ];
  }, [detail, navPerUnit]);

  const isMutualFund = isMutualFundType(detail?.type ?? "");

  // Mutual funds use the fund-transactions endpoint; others use the legacy endpoint
  const { data: fundTxnResponse, isLoading: fundTxnLoading } = useFundTransactions(
    open && detail && isMutualFund ? detail.placementId : null,
    customerId,
  );
  const { data: legacyTxnResponse, isLoading: legacyTxnLoading } = useInvestmentTransactions(
    open && detail && !isMutualFund ? detail.placementId : null,
    detail?.type ?? null,
    customerId,
  );

  const txnLoading = isMutualFund ? fundTxnLoading : legacyTxnLoading;

  // Fetch fund earnings for products that show interest earnings
  const showInterestEarning = detail?.actions?.showInterestEarning ?? false;
  const showInvestmentDetails = detail?.actions?.showInvestmentDetails ?? false;
  const { data: earningsResponse, isLoading: earningsLoading } = useFundEarnings(
    open && detail && showInterestEarning ? detail.placementId : null,
    customerId,
  );
  const earningsList = earningsResponse?.data?.earnings ?? [];

  const allTransactions = useMemo(
    () =>
      isMutualFund
        ? mapFundTransactions(fundTxnResponse?.data ?? [])
        : mapTransactions(legacyTxnResponse?.data ?? []),
    [isMutualFund, fundTxnResponse, legacyTxnResponse],
  );
  const visibleTransactions = showAllTxns
    ? allTransactions
    : allTransactions.slice(0, INITIAL_TX_COUNT);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) {
        setShowAllTxns(false);
        setShowAllDetails(false);
        setBuyMoreOpen(false);
      }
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
                onClick={handleBuyMoreOpen}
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

            {/* Interest Earnings or Investment Details based on API flags */}
            {showInterestEarning && (
              <div className="mt-8">
                <div className="flex items-center justify-between">
                  <h3 className="font-sans text-base font-semibold text-meristem-grey-650 dark:text-dark-100">
                    Interest Earnings
                  </h3>
                  {earningsList.length > 5 && (
                    <button
                      type="button"
                      className="font-sans text-xs font-medium text-meristem-grey-425 transition-colors hover:text-meristem-grey-650 dark:text-dark-200 dark:hover:text-dark-100"
                    >
                      View All
                    </button>
                  )}
                </div>

                {earningsLoading ? (
                  <div className="flex min-h-[80px] items-center justify-center">
                    <Loader2 className="size-5 animate-spin text-meristem-grey-425" />
                  </div>
                ) : (
                <div className="mt-4 space-y-0 overflow-hidden rounded-xl border border-meristem-grey-150 px-4 dark:border-dark-500">
                  {earningsList.slice(0, 5).map((earning, i) => (
                    <div
                      key={`${earning.date}-${i}`}
                      className={cn(
                        "flex items-center justify-between py-3.5",
                        "border-b border-meristem-grey-150 last:border-b-0 dark:border-dark-500",
                      )}
                    >
                      <span className="font-sans text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                        {earning.date}
                      </span>
                      <span className="font-sans text-sm font-normal tabular-nums text-msbl-green-850 dark:text-msbl-green-300">
                        +₦{formatMoney(Math.abs(earning.interest))}
                      </span>
                    </div>
                  ))}
                  {earningsList.length === 0 && (
                    <p className="py-4 text-center text-sm text-meristem-grey-425 dark:text-dark-200">
                      No interest earnings yet
                    </p>
                  )}
                </div>
                )}
              </div>
            )}

            {showInvestmentDetails && (() => {
              const PRIORITY_KEYS = new Set(["status", "riskLevel"]);
              const DEFERRED_KEYS = new Set([
                "bookOfAccountId", "customerName", "customerId", "customerName",
                "fundDescription", "fundId", "currencyDescription", "currencyId",
                "debitAccountDescription", "debitAccountId", "dateClosed",
                "isClosedYesNo", "lastAccruedDate", "maturityMandate",
                "productId", "rolloverSequence", "accountType",
              ]);
              const INITIAL_COUNT = 10;

              const allRows = Object.entries(detail)
                .filter(([key, val]) => !["type", "actions", "id"].includes(key) && val != null && val !== "")
                .map(([key, val]) => {
                  const label = key
                    .replace(/([A-Z])/g, " $1")
                    .replace(/^./, (c) => c.toUpperCase())
                    .trim();
                  const formatted =
                    typeof val === "number"
                      ? key.toLowerCase().includes("rate") || key.toLowerCase().includes("sequence")
                        ? String(val)
                        : `₦${formatMoney(val)}`
                      : String(val);
                  const isPill = key === "status" || key === "riskLevel";
                  const priority = PRIORITY_KEYS.has(key) ? 0 : DEFERRED_KEYS.has(key) ? 2 : 1;
                  return { label, value: formatted, key, isPill, priority };
                })
                .sort((a, b) => a.priority - b.priority);

              const visibleRows = showAllDetails ? allRows : allRows.slice(0, INITIAL_COUNT);
              const hasMore = allRows.length > INITIAL_COUNT;

              return (
              <div className="mt-8">
                <div className="flex items-center justify-between">
                  <h3 className="font-sans text-base font-semibold text-meristem-grey-650 dark:text-dark-100">
                    Investment Details
                  </h3>
                  {hasMore && (
                    <button
                      type="button"
                      onClick={() => setShowAllDetails((v) => !v)}
                      className="font-sans text-xs font-medium text-meristem-grey-425 transition-colors hover:text-meristem-grey-650 dark:text-dark-200 dark:hover:text-dark-100"
                    >
                      {showAllDetails ? "Show Less" : "View All"}
                    </button>
                  )}
                </div>

                <div className="mt-4 overflow-hidden rounded-xl border border-meristem-grey-150 px-4 dark:border-dark-500">
                  {visibleRows.map((row) => (
                    <div
                      key={row.key}
                      className={cn(
                        "flex items-center justify-between py-3.5",
                        "border-b border-meristem-grey-150 last:border-b-0 dark:border-dark-500",
                      )}
                    >
                      <span className="font-sans text-sm font-light text-meristem-grey-425 dark:text-dark-200">
                        {row.label}
                      </span>
                      {row.isPill ? (
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2.5 py-0.5 font-sans text-xs font-medium capitalize",
                            row.value.toLowerCase() === "active" || row.value.toLowerCase() === "low"
                              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                              : row.value.toLowerCase() === "medium"
                                ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                                : row.value.toLowerCase() === "high"
                                  ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                  : "bg-meristem-grey-100 text-meristem-grey-650 dark:bg-dark-500 dark:text-dark-100",
                          )}
                        >
                          {row.value}
                        </span>
                      ) : (
                        <span className="font-sans text-sm font-normal tabular-nums text-meristem-grey-650 dark:text-dark-100">
                          {row.value}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              );
            })()}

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

    {/* ── Buy More Modal ── */}
    <TopupDialog
      open={buyMoreOpen}
      onOpenChange={setBuyMoreOpen}
      walletBalance={availableBalance}
      navPerUnit={navPerUnit}
      previewRows={topupPreviewRows}
      previewTitle={detail ? `Buy ${detail.productDescription}` : "Confirm Top-up"}
      onConfirm={handleTopUpConfirm}
      isSubmitting={buyMoreSubmitting}
      showSuccess={buyMoreSuccess}
      successMessage={(amount) =>
        `Your investment of ₦${formatMoney(amount)} has been submitted successfully.`
      }
      onSuccessOkay={() => {
        setBuyMoreSuccess(false);
        setBuyMoreOpen(false);
        router.push("/mwml");
        router.refresh();
      }}
    />
    </>
  );
}
