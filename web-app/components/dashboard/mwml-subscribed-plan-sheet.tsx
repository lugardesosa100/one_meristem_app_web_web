"use client";

import { useCallback, useMemo, useState, type ChangeEvent } from "react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Plus,
  Minus,
  Loader2,
  X,
  Check,
} from "lucide-react";
import {
  SideDialog,
  SideDialogContent,
} from "@/components/ui/side-dialog";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { motion } from "motion/react";
import { TransactionHistory } from "@/components/dashboard/wealth/transaction-history";
import { MwmlRedemptionDialog } from "@/components/dashboard/mwml-redemption-dialog";
import { useInvestmentTransactions, useMoneyMarketFundTopUp, useFixedIncomeFundTopUp } from "@/hooks/use-wealth";
import { useWalletStore } from "@/store";
import { handleApiError } from "@/lib/axios";
import { successCheckBackgroundSpinTransition } from "@/components/dashboard/animation-variants";
import type { InvestmentDetailData, InvestmentTransaction } from "@/lib/types/wealth";

/* ── Helpers ── */

function formatMoney(n: number): string {
  return (n ?? 0).toLocaleString("en-US", {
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

const QUICK_AMOUNTS = [10_000, 50_000, 100_000, 250_000, 500_000, 1_000_000] as const;

type BuyMorePhase = "amount" | "preview" | "submitting" | "success";

function digitsOnly(s: string): string {
  return s.replace(/\D/g, "");
}

function formatAmountDisplay(digits: string): string {
  if (!digits) return "";
  const n = parseInt(digits, 10);
  if (!Number.isFinite(n) || n === 0) return digits === "" ? "" : "0";
  return n.toLocaleString("en-US");
}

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

  // Buy More state
  const [buyMorePhase, setBuyMorePhase] = useState<BuyMorePhase | null>(null);
  const [amountDigits, setAmountDigits] = useState("");

  const { availableBalance } = useWalletStore();
  const { mutate: topUpMMF } = useMoneyMarketFundTopUp();
  const { mutate: topUpFIF } = useFixedIncomeFundTopUp();

  const amountNumber = useMemo(() => {
    const n = parseInt(amountDigits || "0", 10);
    return Number.isFinite(n) ? n : 0;
  }, [amountDigits]);

  const onAmountChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const d = digitsOnly(e.target.value);
    if (d === "") { setAmountDigits(""); return; }
    setAmountDigits(String(parseInt(d, 10)));
  }, []);

  const navPerUnit = useMemo(() => {
    if (!detail) return 0;
    // For mutual funds / MMF, interestRate is used as bid/offer (NAV)
    // investmentAmount / currentBalanceAmount can approximate it
    // But we'll use a sensible default if we can't derive it
    return detail.interestRate > 0 ? detail.interestRate : 1;
  }, [detail]);

  const computedUnits = useMemo(() => {
    if (navPerUnit <= 0 || amountNumber <= 0) return 0;
    return amountNumber / navPerUnit;
  }, [amountNumber, navPerUnit]);

  const canContinueAmount = amountNumber > 0 && amountNumber <= availableBalance;

  const handleBuyMoreOpen = useCallback(() => {
    setAmountDigits("");
    setBuyMorePhase("amount");
  }, []);

  const handleBuyMoreBack = useCallback(() => {
    if (buyMorePhase === "preview") {
      setBuyMorePhase("amount");
    } else {
      setBuyMorePhase(null);
      setAmountDigits("");
    }
  }, [buyMorePhase]);

  const handleAmountContinue = useCallback(() => {
    if (!canContinueAmount) return;
    setBuyMorePhase("preview");
  }, [canContinueAmount]);

  const handleTopUpConfirm = useCallback(() => {
    if (!detail) return;
    const category = resolveTopUpCategory(detail.type);

    setBuyMorePhase("submitting");

    if (category === "money-market") {
      topUpMMF(
        { fundId: detail.fundId, amount: amountNumber },
        {
          onSuccess: () => setBuyMorePhase("success"),
          onError: (error) => {
            const apiError = handleApiError(error);
            toast.error(apiError.message);
            setBuyMorePhase("preview");
          },
        },
      );
    } else if (category === "fixed-income") {
      const units = navPerUnit > 0 ? amountNumber / navPerUnit : 0;
      topUpFIF(
        { fundId: detail.fundId, units },
        {
          onSuccess: () => setBuyMorePhase("success"),
          onError: (error) => {
            const apiError = handleApiError(error);
            toast.error(apiError.message);
            setBuyMorePhase("preview");
          },
        },
      );
    } else {
      toast.info("Top-up is not yet available for this investment type.");
      setBuyMorePhase("preview");
    }
  }, [detail, amountNumber, navPerUnit, topUpMMF, topUpFIF]);

  const handleSuccessOkay = useCallback(() => {
    setBuyMorePhase(null);
    setAmountDigits("");
  }, []);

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
      if (!next) {
        setShowAllTxns(false);
        setBuyMorePhase(null);
        setAmountDigits("");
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

            {/* ── Buy More: Amount Step ── */}
            {buyMorePhase === "amount" && detail && (
              <>
                <button
                  type="button"
                  onClick={handleBuyMoreBack}
                  className={cn(
                    "flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
                    "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
                  )}
                  aria-label="Back"
                >
                  <ArrowLeft className="size-5 text-meristem-grey-650 dark:text-dark-100" />
                </button>

                <h2 className="mt-8 font-sans text-2xl font-medium leading-none text-meristem-grey-650 dark:text-dark-100">
                  Amount To Invest
                </h2>

                <div className="mt-4 flex items-center justify-between">
                  <span className="font-sans text-sm font-light text-meristem-grey-425 dark:text-dark-200">
                    Wallet Balance
                  </span>
                  <span className="font-sans text-sm font-normal tabular-nums text-meristem-grey-650 dark:text-dark-100">
                    ₦{formatMoney(availableBalance)}
                  </span>
                </div>

                {/* Large amount input */}
                <div className="mt-8 flex items-baseline justify-center gap-1">
                  <span className="font-sans text-4xl font-semibold text-meristem-grey-650 dark:text-dark-100">₦</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formatAmountDisplay(amountDigits)}
                    onChange={onAmountChange}
                    placeholder="0"
                    className="w-full bg-transparent text-center font-sans text-4xl font-semibold text-meristem-grey-650 outline-none placeholder:text-meristem-grey-200 dark:text-dark-100 dark:placeholder:text-dark-400"
                  />
                </div>

                {/* Unit value */}
                {amountNumber > 0 && (
                  <p className="mt-2 text-center font-sans text-xs font-light text-meristem-grey-425 dark:text-dark-200">
                    Unit Value: {computedUnits.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                )}

                {/* Quick amount pills */}
                <div className="mt-6 grid grid-cols-3 gap-2">
                  {QUICK_AMOUNTS.map((qa) => (
                    <button
                      key={qa}
                      type="button"
                      onClick={() => setAmountDigits(String(qa))}
                      className={cn(
                        "rounded-lg border px-3 py-2.5 font-sans text-sm font-light transition-colors",
                        amountNumber === qa
                          ? "border-meristem-grey-650 bg-meristem-grey-75 text-meristem-grey-650 dark:border-dark-100 dark:bg-dark-600 dark:text-dark-100"
                          : "border-meristem-grey-150 text-meristem-grey-500 hover:bg-meristem-grey-50 dark:border-dark-500 dark:text-dark-200 dark:hover:bg-dark-600",
                      )}
                    >
                      {qa.toLocaleString("en-US")}
                    </button>
                  ))}
                </div>

                {/* Warning if over balance */}
                {amountNumber > availableBalance && amountNumber > 0 && (
                  <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-900 dark:bg-red-950/30">
                    <span className="mt-0.5 text-sm">⚠️</span>
                    <p className="font-sans text-xs text-red-600 dark:text-red-400">
                      You can top up to these withdrawals and more! Fund your Flexible Savings.
                    </p>
                  </div>
                )}

                {/* Continue button */}
                <button
                  type="button"
                  disabled={!canContinueAmount}
                  onClick={handleAmountContinue}
                  className={cn(
                    "mt-8 w-full rounded-xl py-3.5 font-sans text-sm font-normal text-white transition-colors",
                    canContinueAmount
                      ? "bg-meristem-grey-900 hover:bg-meristem-grey-800 dark:bg-dark-100 dark:text-dark-800 dark:hover:bg-dark-200"
                      : "bg-meristem-grey-300 cursor-not-allowed dark:bg-dark-500",
                  )}
                >
                  Continue
                </button>
              </>
            )}

            {/* ── Buy More: Preview Step ── */}
            {(buyMorePhase === "preview" || buyMorePhase === "submitting") && detail && (
              <>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={handleBuyMoreBack}
                    className={cn(
                      "flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
                      "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
                    )}
                    aria-label="Back"
                  >
                    <ArrowLeft className="size-5 text-meristem-grey-650 dark:text-dark-100" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenChange(false)}
                    className={cn(
                      "flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
                      "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
                    )}
                    aria-label="Close"
                  >
                    <X className="size-5 text-meristem-grey-650 dark:text-dark-100" />
                  </button>
                </div>

                <h2 className="mt-8 font-sans text-2xl font-medium leading-none text-meristem-grey-650 dark:text-dark-100">
                  Buy {detail.productDescription}
                </h2>

                <div
                  className={cn(
                    "mt-10 overflow-hidden rounded-lg bg-meristem-grey-350/40 dark:bg-dark-550",
                  )}
                >
                  {([
                    { label: "Fund Name", value: detail.fundDescription || detail.productDescription },
                    {
                      label: "Units",
                      value: computedUnits.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 4 }),
                    },
                    {
                      label: "Price Per Unit",
                      value: `₦ ${navPerUnit.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 2 })}`,
                    },
                    {
                      label: "Amount",
                      value: `₦ ${formatMoney(amountNumber)}`,
                    },
                  ] as const).map((row, i) => (
                    <div
                      key={row.label}
                      className={cn(
                        "flex items-start justify-between gap-4 px-4 py-3.5 font-sans text-sm",
                        i < 3 && "border-b border-meristem-grey-150 dark:border-dark-400",
                      )}
                    >
                      <span className="font-light text-meristem-grey-425 dark:text-dark-200">
                        {row.label}
                      </span>
                      <span className="text-right font-normal tabular-nums text-meristem-grey-650 dark:text-dark-100">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Continue / Submit button */}
                <button
                  type="button"
                  disabled={buyMorePhase === "submitting"}
                  onClick={handleTopUpConfirm}
                  className={cn(
                    "mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-meristem-grey-900 py-3.5 font-sans text-sm font-normal text-white transition-colors",
                    buyMorePhase === "submitting"
                      ? "cursor-not-allowed opacity-70"
                      : "hover:bg-meristem-grey-800 dark:bg-dark-100 dark:text-dark-800 dark:hover:bg-dark-200",
                  )}
                >
                  {buyMorePhase === "submitting" && (
                    <Loader2 className="size-4 animate-spin" />
                  )}
                  Continue
                </button>
              </>
            )}

            {/* ── Buy More: Success Step ── */}
            {buyMorePhase === "success" && (
              <div className="flex min-h-[400px] flex-col items-center justify-center">
                <motion.div
                  className="flex size-20 items-center justify-center rounded-full bg-msbl-green-150 dark:bg-msbl-green/20"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={successCheckBackgroundSpinTransition}
                >
                  <Check className="size-10 text-msbl-green-750" strokeWidth={2.5} />
                </motion.div>
                <h3 className="mt-6 font-sans text-xl font-medium text-meristem-grey-650 dark:text-dark-100">
                  Top-up Successful
                </h3>
                <p className="mt-2 text-center font-sans text-sm font-light text-meristem-grey-425 dark:text-dark-200">
                  Your investment of ₦{formatMoney(amountNumber)} has been submitted successfully.
                </p>
                <button
                  type="button"
                  onClick={handleSuccessOkay}
                  className="mt-8 w-full max-w-[280px] rounded-xl bg-meristem-grey-900 py-3.5 font-sans text-sm font-normal text-white transition-colors hover:bg-meristem-grey-800 dark:bg-dark-100 dark:text-dark-800 dark:hover:bg-dark-200"
                >
                  Okay
                </button>
              </div>
            )}

            {/* ── Main Detail View ── */}
            {!buyMorePhase && (
            <>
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
