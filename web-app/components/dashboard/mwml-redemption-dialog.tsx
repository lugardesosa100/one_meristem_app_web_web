"use client";

import { useCallback, useMemo, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, X } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { successCheckBackgroundSpinTransition } from "@/components/dashboard/animation-variants";
import { useMoneyMarketFundRedeem, useFixedDepositLiquidate } from "@/hooks/use-wealth";
import { useIsMobile } from "@/hooks/use-mobile";
import { handleApiError } from "@/lib/axios";
import type { InvestmentDetailData } from "@/lib/types/wealth";
import { CautionIcon } from "../svgs";
import { SecurityPinModal } from "@/components/dashboard/security-pin-modal";

/* ── Helpers ── */

function formatMoney(n: number): string {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function digitsOnly(s: string): string {
  return s.replace(/\D/g, "");
}

function formatAmountDisplay(digits: string): string {
  if (!digits) return "";
  const n = parseInt(digits, 10);
  if (!Number.isFinite(n) || n === 0) return digits === "" ? "" : "0";
  return n.toLocaleString("en-US");
}

/* ── Preset quick-select amounts ── */
const AMOUNT_PRESETS = [50_000, 100_000, 500_000, 1_000_000] as const;

/* ── Resolve redemption type from detail.type ── */
function isMoneyMarketFund(type: string): boolean {
  const t = type.toLowerCase();
  return t.includes("money") || t.includes("mmf") || t.includes("mutual");
}

/* ── Component ── */

interface MwmlRedemptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  detail: InvestmentDetailData;
  onSuccess?: () => void;
}

export function MwmlRedemptionDialog({
  open,
  onOpenChange,
  detail,
  onSuccess,
}: MwmlRedemptionDialogProps) {
  const [phase, setPhase] = useState<"summary" | "success">("summary");
  const [amountDigits, setAmountDigits] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const isMobile = useIsMobile();
  const router = useRouter();

  const { mutate: redeemMMF, isPending: isRedeemingMMF } =
    useMoneyMarketFundRedeem();
  const { mutate: liquidateFD, isPending: isLiquidatingFD } =
    useFixedDepositLiquidate();

  const isMMF = isMoneyMarketFund(detail.type);
  const isRedeeming = isMMF ? isRedeemingMMF : isLiquidatingFD;

  const investmentAmount = detail.investmentAmount;

  const amountNumber = useMemo(() => {
    const n = parseInt(amountDigits || "0", 10);
    return Number.isFinite(n) ? n : 0;
  }, [amountDigits]);

  const displayAmount = useMemo(() => {
    if (amountDigits === "") return "";
    return formatAmountDisplay(amountDigits);
  }, [amountDigits]);

  const exceedsBalance = amountNumber > investmentAmount;
  const isRedeemAll = amountNumber === investmentAmount;

  const canContinue = amountNumber > 0 && amountNumber <= investmentAmount;

  const onAmountChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const d = digitsOnly(e.target.value);
      if (d === "") {
        setAmountDigits("");
        return;
      }
      setAmountDigits(String(parseInt(d, 10)));
    },
    [],
  );

  const handleRedeemAll = useCallback(() => {
    setAmountDigits(String(investmentAmount));
  }, [investmentAmount]);

  const handleContinue = useCallback(() => {
    if (!canContinue) return;
    onOpenChange(false);
    setPhase("summary");
    setSheetOpen(true);
  }, [canContinue, onOpenChange]);

  const handleConfirm = useCallback(() => {
    setPinOpen(true);
  }, []);

  const handlePinSuccess = useCallback(() => {
    if (isMMF) {
      redeemMMF(
        {
          fundId: detail.fundId,
          amount: amountNumber,
        },
        {
          onSuccess: () => {
            setPhase("success");
          },
          onError: (error) => {
            const apiError = handleApiError(error);
            toast.error(apiError.message);
          },
        },
      );
    } else {
      const today = new Date().toISOString().split("T")[0];
      liquidateFD(
        {
          placementId: detail.placementId,
          date: today,
        },
        {
          onSuccess: () => {
            setPhase("success");
          },
          onError: (error) => {
            const apiError = handleApiError(error);
            toast.error(apiError.message);
          },
        },
      );
    }
  }, [isMMF, detail.fundId, detail.placementId, amountNumber, redeemMMF, liquidateFD]);

  const handleSuccessOkay = useCallback(() => {
    setPhase("summary");
    setAmountDigits("");
    setSheetOpen(false);
    onSuccess?.();
    router.push("/mwml");
    router.refresh();
  }, [onSuccess, router]);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) {
        setAmountDigits("");
      }
      onOpenChange(next);
    },
    [onOpenChange],
  );

  const handleSheetOpenChange = useCallback(
    (next: boolean) => {
      if (!next) {
        setPhase("summary");
        setAmountDigits("");
      }
      setSheetOpen(next);
    },
    [],
  );

  const handleBack = useCallback(() => {
    handleOpenChange(false);
  }, [handleOpenChange]);

  const handleSheetBack = useCallback(() => {
    setSheetOpen(false);
    setPhase("summary");
    onOpenChange(true);
  }, [onOpenChange]);

  /* ── Penalty info ── */
  const hasPenalty = detail.actions.penaltyOnEarlyWithdrawal;
  const penaltyRate = detail.preLiquidationPenaltyRate;

  return (
    <>
    {/* ─── AMOUNT ENTRY — centered dialog ─── */}
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          "flex! flex-col! gap-0 border-meristem-grey-150 bg-white p-0 shadow-xl sm:rounded-3xl",
          "dark:border-dark-500 dark:bg-dark-800",
          "h-fit max-h-[calc(100dvh-32px)] w-[min(558px,calc(100vw-32px))] max-w-[min(558px,calc(100vw-32px))] overflow-hidden sm:max-w-[min(558px,calc(100vw-32px))]",
          "translate-x-[-50%] translate-y-[-50%] data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
        )}
        aria-describedby={undefined}
      >
        {/* ─── AMOUNT ENTRY PHASE ─── */}
        <div className="max-h-[calc(100dvh-32px)] overflow-y-auto overscroll-contain px-8 pb-8 pt-8">
            <button
              type="button"
              onClick={handleBack}
              className={cn(
                "flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
                "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
              )}
              aria-label="Back"
            >
              <ArrowLeft className="size-5 text-meristem-grey-650 dark:text-dark-100" />
            </button>

            <DialogTitle asChild>
              <h2
                className={cn(
                  "mt-8 font-sans text-xl font-normal text-meristem-grey-650",
                  "md:text-2xl dark:text-dark-100",
                )}
              >
                Amount To Redeem
              </h2>
            </DialogTitle>

            {/* Investment balance */}
            <div
              className={cn(
                "mt-6 flex items-center justify-between rounded-lg bg-meristem-grey-75 px-4 py-3.5",
                "dark:bg-dark-550",
              )}
            >
              <span className="font-sans text-sm font-normal text-meristem-grey-425 dark:text-dark-200">
                Portfolio Balance
              </span>
              <span className="font-sans text-sm font-normal tabular-nums text-meristem-grey-650 dark:text-dark-100">
                ₦ {formatMoney(investmentAmount)}
              </span>
            </div>

            {/* Amount input */}
            <div className="mt-10 flex flex-col items-center">
              <label className="sr-only" htmlFor="mwml-redeem-amount">
                Redemption amount
              </label>
              <div className="relative w-full text-center">
                <input
                  id="mwml-redeem-amount"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={displayAmount}
                  onChange={onAmountChange}
                  placeholder={formatAmountDisplay(String(investmentAmount))}
                  className={cn(
                    "w-full border-0 bg-transparent text-center font-sans text-4xl font-light tracking-tight",
                    "text-meristem-grey-650 placeholder:font-light placeholder:text-meristem-grey-300",
                    "caret-meristem-grey-900 outline-none focus:ring-0 md:text-5xl",
                    "dark:text-dark-100 dark:caret-dark-100 dark:placeholder:text-dark-400",
                    exceedsBalance && "text-red-500 dark:text-red-400",
                  )}
                />
              </div>
            </div>

            {/* Error: exceeds balance */}
            {exceedsBalance && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-1">
                <p className="font-sans text-[10px] sm:text-xs font-normal text-red-500 dark:text-red-400">
                  Amount exceeds your investment balance of ₦{formatMoney(investmentAmount)}
                </p>
                <span className="text-xs sm:text-sm text-meristem-grey-300 dark:text-dark-300">&middot;</span>
                <button
                  type="button"
                  onClick={handleRedeemAll}
                  className="font-sans text-[10px] sm:text-xs font-normal underline text-meristem-grey-650 transition-colors hover:text-red-700 dark:text-white dark:hover:text-red-300"
                >
                  Redeem all 
                </button>
              </div>
            )}

            {/* Preset amounts */}
            <div className="mt-10 grid grid-cols-4 gap-2">
              {AMOUNT_PRESETS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAmountDigits(String(amt))}
                  className={cn(
                    "h-9 rounded-lg bg-meristem-grey-75 font-sans text-xs font-medium text-meristem-grey-650 md:h-10",
                    "transition-colors hover:bg-meristem-grey-120 dark:bg-dark-550 dark:text-dark-100 dark:hover:bg-dark-500",
                    amountNumber === amt &&
                      "bg-meristem-grey-150 ring-2 ring-meristem-grey-300 dark:bg-dark-500 dark:ring-dark-400",
                  )}
                >
                  {amt.toLocaleString("en-US")}
                </button>
              ))}
            </div>

            {/* Penalty warning */}
            {hasPenalty && (
              <div
                className={cn(
                  "mt-8 rounded-xl flex gap-2 bg-mwml-purple-50 px-4 py-3 dark:bg-mwml-purple-750",
                )}
              >
                <CautionIcon size={18} className="mt-0.5 shrink-0 text-mwml-purple-850 dark:text-mwml-purple-900" />
                <p className="font-sans text-xs font-normal leading-relaxed text-meristem-grey-425 dark:text-white">
                  This investment has an early liquidation penalty of{" "}
                  <span className="font-medium">{penaltyRate}%</span>. If
                  you redeem before the first {detail.tenorDays} days, you will be charged
                  the penalty fee.
                </p>
              </div>
            )}
            {detail.actions.penaltyOnInterest && (
              <div
                className={cn(
                  "mt-3 rounded-xl flex gap-2 bg-mwml-purple-50 px-4 py-3 dark:bg-mwml-purple-750",
                  !hasPenalty && "mt-8",
                )}
              >
                <CautionIcon size={18} className="mt-0.5 shrink-0 text-mwml-purple-850 dark:text-mwml-purple-900" />
                <p className="font-sans text-xs font-normal leading-relaxed text-meristem-grey-425 dark:text-white">
                  Penalty on interest applies to this investment.
                </p>
              </div>
            )}

            {/* Continue button */}
            <button
              type="button"
              disabled={!canContinue}
              onClick={handleContinue}
              className={cn(
                "mt-14 h-[52px] w-full rounded-xl font-sans text-sm font-semibold text-white transition-colors",
                "bg-dark-750 hover:bg-meristem-grey-900 disabled:cursor-not-allowed disabled:opacity-50",
                "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
              )}
            >
              Continue
            </button>
          </div>
      </DialogContent>
    </Dialog>

    {/* ─── TRANSACTION SUMMARY / SUCCESS ─── */}
    {/* Mobile: centered dialog · Desktop: side sheet */}
    {isMobile ? (
      <Dialog open={sheetOpen} onOpenChange={handleSheetOpenChange}>
        <DialogContent
          showCloseButton={false}
          className={cn(
            "flex! flex-col! gap-0 border-meristem-grey-150 bg-white p-0 shadow-xl sm:rounded-3xl",
            "dark:border-dark-500 dark:bg-dark-800",
            "h-fit max-h-[calc(100dvh-32px)] w-[min(558px,calc(100vw-32px))] max-w-[min(558px,calc(100vw-32px))] overflow-hidden sm:max-w-[min(558px,calc(100vw-32px))]",
            "translate-x-[-50%] translate-y-[-50%] data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
          )}
          aria-describedby={undefined}
        >
          {phase === "summary" ? (
            <div className="max-h-[calc(100dvh-32px)] overflow-y-auto overscroll-contain px-8 pb-8 pt-8">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleSheetBack}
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
                  onClick={() => handleSheetOpenChange(false)}
                  className={cn(
                    "flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
                    "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
                  )}
                  aria-label="Close"
                >
                  <X className="size-5 text-meristem-grey-650 dark:text-dark-100" />
                </button>
              </div>

              <DialogTitle asChild>
                <h2 className="mt-8 font-sans text-xl font-medium text-meristem-grey-650 md:text-2xl dark:text-dark-100">
                  Transaction Summary
                </h2>
              </DialogTitle>

              <div
                className={cn(
                  "mt-14 overflow-hidden rounded-[8px] bg-meristem-grey-350 px-4",
                  "dark:bg-dark-550",
                )}
              >
                {(
                  [
                    { label: "Fund Name", value: detail.fundDescription },
                    { label: "Product", value: detail.productDescription },
                    { label: "Redemption Amount", value: `₦ ${formatMoney(amountNumber)}` },
                    ...(isRedeemAll
                      ? [{ label: "Redemption Type", value: "Full Redemption" }]
                      : [{ label: "Redemption Type", value: "Partial Redemption" }]),
                    { label: "Interest Rate", value: `${detail.interestRate}%` },
                    ...(hasPenalty
                      ? [{ label: "Pre-Liquidation Penalty", value: `${penaltyRate}%` }]
                      : []),
                  ] as { label: string; value: string }[]
                ).map((row, i) => (
                  <div
                    key={row.label}
                    className={cn(
                      "flex items-start justify-between gap-4 py-3.5 font-sans text-sm font-light",
                      i > 0 && "border-t border-neutral-350 dark:border-dark-300",
                    )}
                  >
                    <span className="shrink-0 text-meristem-grey-425 dark:text-dark-200">
                      {row.label}
                    </span>
                    <span className="min-w-0 text-right text-meristem-grey-975 dark:text-dark-100">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>

              {hasPenalty && (
                <p className="mt-4 font-sans text-xs font-normal leading-relaxed text-red-500 dark:text-red-400">
                  An early liquidation penalty of {penaltyRate}% may apply to this redemption.
                </p>
              )}

              <button
                type="button"
                onClick={handleConfirm}
                disabled={isRedeeming}
                className={cn(
                  "mt-8 flex h-[52px] w-full items-center justify-center rounded-xl font-sans text-sm font-semibold text-white transition-colors",
                  "bg-dark-750 hover:bg-meristem-grey-900 disabled:cursor-not-allowed disabled:opacity-50",
                  "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
                )}
              >
                {isRedeeming ? (
                  <Loader2 className="size-5 animate-spin" />
                ) : (
                  "Confirm Request"
                )}
              </button>
            </div>
          ) : (
            <>
              <DialogTitle className="sr-only">Redemption successful</DialogTitle>
              <div className="flex flex-col">
                <div className="overflow-y-auto">
                  <div className="relative flex flex-col items-center px-8 pb-6 pt-14 text-center">
                    <button
                      type="button"
                      onClick={handleSuccessOkay}
                      className={cn(
                        "absolute left-8 top-8 flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
                        "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
                      )}
                      aria-label="Close"
                    >
                      <X className="size-5 text-meristem-grey-650 dark:text-dark-100" />
                    </button>

                    <div className="relative size-[240px] shrink-0">
                      <motion.div
                        className="absolute inset-0 flex items-center justify-center"
                        animate={{ rotate: 360 }}
                        transition={successCheckBackgroundSpinTransition}
                      >
                        <img
                          src="/svgs/success-check-background.svg"
                          alt=""
                          className="size-[240px] max-w-none object-contain"
                        />
                      </motion.div>
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <img
                          src="/svgs/success-checkmark.svg"
                          alt=""
                          className="relative z-10 size-[112px] object-contain"
                        />
                      </div>
                    </div>

                    <h3 className="mt-5 font-sans text-2xl font-medium leading-none text-meristem-grey-650 dark:text-dark-100">
                      Success
                    </h3>
                    <p className="mt-2 max-w-sm font-sans text-base font-light leading-relaxed text-meristem-grey-425 dark:text-dark-200">
                      Your redemption of{" "}
                      <span className="font-normal text-meristem-grey-650 dark:text-dark-100">
                        ₦{formatMoney(amountNumber)}
                      </span>{" "}
                      has been submitted and will be processed shortly
                    </p>
                  </div>
                </div>
                <div className="px-8 pb-8 pt-2">
                  <button
                    type="button"
                    onClick={handleSuccessOkay}
                    className={cn(
                      "h-[52px] w-full rounded-xl font-sans text-sm font-semibold text-white",
                      "bg-dark-750 transition-colors hover:bg-meristem-grey-900",
                      "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
                    )}
                  >
                    Okay
                  </button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    ) : (
      <Sheet open={sheetOpen} onOpenChange={handleSheetOpenChange}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className={cn(
            "z-60 gap-0 p-0 shadow-lg",
            "rounded-tl-[32px] border-meristem-grey-150 bg-white dark:border-dark-300 dark:bg-dark-800",
            "h-full w-[min(100vw,484px)]! max-w-[min(100vw,484px)]! sm:max-w-[min(100vw,484px)]! lg:w-[484px]! lg:min-w-[484px]! lg:max-w-[484px]!",
          )}
          aria-describedby={undefined}
        >
          <button
            type="button"
            onClick={() => handleSheetOpenChange(false)}
            className={cn(
              "absolute top-5 z-20 flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
              "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
              phase === "summary" ? "right-5" : "left-5",
            )}
            aria-label="Close"
          >
            <X className="size-5 text-meristem-grey-650 dark:text-dark-100" />
          </button>

          {phase === "summary" ? (
            <>
              <SheetTitle className="sr-only">
                Redeem {detail.productDescription} — summary
              </SheetTitle>
              <button
                type="button"
                onClick={handleSheetBack}
                className={cn(
                  "absolute left-5 top-5 z-20 flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
                  "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
                )}
                aria-label="Back"
              >
                <ArrowLeft className="size-5 text-meristem-grey-650 dark:text-dark-100" />
              </button>
              <div className="flex h-full min-h-0 flex-col">
                <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4 pt-[92px]">
                  <h2 className="pr-12 font-sans text-2xl font-medium leading-none text-meristem-grey-650 dark:text-dark-100">
                    Transaction Summary
                  </h2>

                  <div
                    className={cn(
                      "mt-14 overflow-hidden rounded-[8px] bg-meristem-grey-350 px-4",
                      "dark:bg-dark-550",
                    )}
                  >
                    {(
                      [
                        { label: "Fund Name", value: detail.fundDescription },
                        { label: "Product", value: detail.productDescription },
                        { label: "Redemption Amount", value: `₦ ${formatMoney(amountNumber)}` },
                        ...(isRedeemAll
                          ? [{ label: "Redemption Type", value: "Full Redemption" }]
                          : [{ label: "Redemption Type", value: "Partial Redemption" }]),
                        { label: "Interest Rate", value: `${detail.interestRate}%` },
                        ...(hasPenalty
                          ? [{ label: "Pre-Liquidation Penalty", value: `${penaltyRate}%` }]
                          : []),
                      ] as { label: string; value: string }[]
                    ).map((row, i) => (
                      <div
                        key={row.label}
                        className={cn(
                          "flex items-start justify-between gap-4 py-3.5 font-sans text-sm font-light",
                          i > 0 && "border-t border-neutral-350 dark:border-dark-300",
                        )}
                      >
                        <span className="shrink-0 text-meristem-grey-425 dark:text-dark-200">
                          {row.label}
                        </span>
                        <span className="min-w-0 text-right text-meristem-grey-975 dark:text-dark-100">
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  {hasPenalty && (
                    <p className="mt-4 font-sans text-xs font-normal leading-relaxed text-red-500 dark:text-red-400">
                      An early liquidation penalty of {penaltyRate}% may apply to this redemption.
                    </p>
                  )}
                </div>

                <div className="shrink-0 px-6 pb-10 pt-2">
                  <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={isRedeeming}
                    className={cn(
                      "flex h-[52px] w-full items-center justify-center rounded-xl font-sans text-sm font-semibold text-white transition-colors",
                      "bg-dark-750 hover:bg-meristem-grey-900 disabled:cursor-not-allowed disabled:opacity-50",
                      "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
                    )}
                  >
                    {isRedeeming ? (
                      <Loader2 className="size-5 animate-spin" />
                    ) : (
                      "Confirm Request"
                    )}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <SheetTitle className="sr-only">Redemption successful</SheetTitle>
              <div className="flex h-full min-h-0 flex-col">
                <div className="min-h-0 flex-1 overflow-y-auto">
                  <div
                    className={cn(
                      "flex min-h-full flex-col justify-center",
                      "px-6 pb-6 pt-14",
                    )}
                  >
                    <div className="flex flex-col items-center text-center">
                      <div className="relative size-[240px] shrink-0">
                        <motion.div
                          className="absolute inset-0 flex items-center justify-center"
                          animate={{ rotate: 360 }}
                          transition={successCheckBackgroundSpinTransition}
                        >
                          <img
                            src="/svgs/success-check-background.svg"
                            alt=""
                            className="size-[240px] max-w-none object-contain"
                          />
                        </motion.div>
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                          <img
                            src="/svgs/success-checkmark.svg"
                            alt=""
                            className="relative z-10 size-[112px] object-contain"
                          />
                        </div>
                      </div>

                      <h3 className="mt-5 font-sans text-2xl font-medium leading-none text-meristem-grey-650 dark:text-dark-100">
                        Success
                      </h3>
                      <p className="mt-2 max-w-sm font-sans text-base font-light leading-relaxed text-meristem-grey-425 dark:text-dark-200">
                        Your redemption of{" "}
                        <span className="font-normal text-meristem-grey-650 dark:text-dark-100">
                          ₦{formatMoney(amountNumber)}
                        </span>{" "}
                        has been submitted and will be processed shortly
                      </p>
                    </div>
                  </div>
                </div>
                <div className="shrink-0 px-6 pb-10 pt-2">
                  <button
                    type="button"
                    onClick={handleSuccessOkay}
                    className={cn(
                      "h-[52px] w-full rounded-xl font-sans text-sm font-semibold text-white",
                      "bg-dark-750 transition-colors hover:bg-meristem-grey-900",
                      "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
                    )}
                  >
                    Okay
                  </button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    )}

    <SecurityPinModal
      open={pinOpen}
      onOpenChange={setPinOpen}
      onSuccess={handlePinSuccess}
    />
    </>
  );
}
