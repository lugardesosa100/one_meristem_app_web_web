"use client";

import { useCallback, useMemo, useState, type ChangeEvent } from "react";
import { ArrowLeft, Loader2, Check } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import { successCheckBackgroundSpinTransition } from "@/components/dashboard/animation-variants";

/* ── Helpers ── */

function formatMoney(n: number): string {
  return (n ?? 0).toLocaleString("en-US", {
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

/* ── Types ── */

type TopupPhase = "amount" | "preview" | "submitting" | "success";

interface PreviewRow {
  label: string;
  value: string;
}

interface TopupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Title shown on the amount step (default: "Amount To Topup") */
  title?: string;
  /** Wallet balance displayed in the card */
  walletBalance: number;
  /** Maximum amount the user can enter (defaults to walletBalance) */
  maxAmount?: number;
  /** Nav per unit for unit value calculation */
  navPerUnit?: number;
  /** Whether to show the unit value chip */
  showUnitValue?: boolean;
  /** Rows to display on the preview step */
  previewRows: (amount: number) => PreviewRow[];
  /** Preview step title */
  previewTitle?: string;
  /** Called when the user confirms on the preview step */
  onConfirm: (amount: number) => void;
  /** Whether the submission is currently loading (shows spinner) */
  isSubmitting?: boolean;
  /** Whether to show the success step */
  showSuccess?: boolean;
  /** Success step title */
  successTitle?: string;
  /** Success step message (receives the amount) */
  successMessage?: (amount: number) => string;
  /** Called when the user clicks "Okay" on the success step */
  onSuccessOkay?: () => void;
}

export function TopupDialog({
  open,
  onOpenChange,
  title = "Amount To Topup",
  walletBalance,
  maxAmount,
  navPerUnit = 0,
  showUnitValue = true,
  previewRows,
  previewTitle = "Confirm Top-up",
  onConfirm,
  isSubmitting = false,
  showSuccess = false,
  successTitle = "Top-up Successful",
  successMessage,
  onSuccessOkay,
}: TopupDialogProps) {
  const [phase, setPhase] = useState<TopupPhase>("amount");
  const [amountDigits, setAmountDigits] = useState("");

  const effectiveMax = maxAmount ?? walletBalance;

  const amountNumber = useMemo(() => {
    const n = parseInt(amountDigits || "0", 10);
    return Number.isFinite(n) ? n : 0;
  }, [amountDigits]);

  const onAmountChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const d = digitsOnly(e.target.value);
    if (d === "") { setAmountDigits(""); return; }
    setAmountDigits(String(parseInt(d, 10)));
  }, []);

  const computedUnits = useMemo(() => {
    if (navPerUnit <= 0 || amountNumber <= 0) return 0;
    return amountNumber / navPerUnit;
  }, [amountNumber, navPerUnit]);

  const canContinue = amountNumber > 0 && amountNumber <= effectiveMax;

  const handleOpenChange = useCallback((v: boolean) => {
    if (!v) {
      setPhase("amount");
      setAmountDigits("");
    }
    onOpenChange(v);
  }, [onOpenChange]);

  const handleBack = useCallback(() => {
    if (phase === "preview") {
      setPhase("amount");
    } else {
      handleOpenChange(false);
    }
  }, [phase, handleOpenChange]);

  const handleContinue = useCallback(() => {
    if (!canContinue) return;
    setPhase("preview");
  }, [canContinue]);

  const handleConfirm = useCallback(() => {
    setPhase("submitting");
    onConfirm(amountNumber);
  }, [amountNumber, onConfirm]);

  const handleSuccessOkay = useCallback(() => {
    setPhase("amount");
    setAmountDigits("");
    onSuccessOkay?.();
    handleOpenChange(false);
  }, [onSuccessOkay, handleOpenChange]);

  const currentPhase = showSuccess
    ? "success"
    : isSubmitting || phase === "submitting"
      ? isSubmitting
        ? "submitting"
        : "preview"
      : phase;

  const rows = useMemo(() => previewRows(amountNumber), [previewRows, amountNumber]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="gap-0 rounded-2xl border-0 p-6 sm:max-w-[480px]"
      >
        <DialogPrimitive.Title className="sr-only">
          {title}
        </DialogPrimitive.Title>

        {/* ── Amount Step ── */}
        {currentPhase === "amount" && (
          <div className="flex flex-col">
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

            <h2 className="mt-6 font-sans text-xl font-medium leading-none text-meristem-grey-650 dark:text-dark-100">
              {title}
            </h2>

            <div className="mt-4 flex bg-meristem-grey-350 items-center justify-between rounded-lg border-0 px-4 py-3 dark:border-dark-500">
              <span className="font-sans text-sm font-light text-meristem-grey-275 dark:text-dark-200">
                Wallet Balance
              </span>
              <span className="font-sans text-sm font-normal tabular-nums text-meristem-grey-650 dark:text-dark-100">
                ₦{formatMoney(walletBalance)}
              </span>
            </div>

            <div className="mt-10 flex items-baseline justify-center">
              <input
                type="text"
                inputMode="numeric"
                value={formatAmountDisplay(amountDigits)}
                onChange={onAmountChange}
                placeholder="0"
                className="w-full bg-transparent text-center font-sans text-[40px] font-normal leading-none text-meristem-grey-650 outline-none placeholder:text-meristem-grey-200 dark:text-dark-100 dark:placeholder:text-dark-400"
              />
            </div>

            {showUnitValue && (
              <p className="mt-3 text-center">
                <span className="inline-flex items-center gap-1 rounded-md bg-meristem-grey-150 border border-meristem-grey-150 px-3 py-1 font-sans text-xs font-light text-meristem-grey-425 dark:border-dark-500 dark:text-dark-200">
                  Unit Value: {computedUnits.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </p>
            )}

            <button
              type="button"
              disabled={!canContinue}
              onClick={handleContinue}
              className={cn(
                "mt-8 w-full rounded-xl py-3.5 font-sans text-sm font-normal text-white transition-colors",
                canContinue
                  ? "bg-meristem-grey-900 hover:bg-meristem-grey-800 dark:bg-dark-100 dark:text-dark-800 dark:hover:bg-dark-200"
                  : "bg-meristem-grey-175 cursor-not-allowed dark:bg-dark-500",
              )}
            >
              Continue
            </button>
          </div>
        )}

        {/* ── Preview Step ── */}
        {(currentPhase === "preview" || currentPhase === "submitting") && (
          <div className="flex flex-col">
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

            <h2 className="mt-6 font-sans text-xl font-medium leading-none text-meristem-grey-650 dark:text-dark-100">
              {previewTitle}
            </h2>

            <div className="mt-6 overflow-hidden rounded-lg bg-meristem-grey-350/40 dark:bg-dark-550">
              {rows.map((row, i) => (
                <div
                  key={row.label}
                  className={cn(
                    "flex items-start justify-between gap-4 px-4 py-3.5 font-sans text-sm",
                    i < rows.length - 1 && "border-b border-meristem-grey-150 dark:border-dark-400",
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

            <button
              type="button"
              disabled={currentPhase === "submitting"}
              onClick={handleConfirm}
              className={cn(
                "mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-meristem-grey-900 py-3.5 font-sans text-sm font-normal text-white transition-colors",
                currentPhase === "submitting"
                  ? "cursor-not-allowed opacity-70"
                  : "hover:bg-meristem-grey-800 dark:bg-dark-100 dark:text-dark-800 dark:hover:bg-dark-200",
              )}
            >
              {currentPhase === "submitting" && (
                <Loader2 className="size-4 animate-spin" />
              )}
              Continue
            </button>
          </div>
        )}

        {/* ── Success Step ── */}
        {currentPhase === "success" && (
          <div className="flex flex-col items-center py-6">
            <motion.div
              className="flex size-20 items-center justify-center rounded-full bg-msbl-green-150 dark:bg-msbl-green/20"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={successCheckBackgroundSpinTransition}
            >
              <Check className="size-10 text-msbl-green-750" strokeWidth={2.5} />
            </motion.div>
            <h3 className="mt-6 font-sans text-xl font-medium text-meristem-grey-650 dark:text-dark-100">
              {successTitle}
            </h3>
            <p className="mt-2 text-center font-sans text-sm font-light text-meristem-grey-425 dark:text-dark-200">
              {successMessage
                ? successMessage(amountNumber)
                : `Your top-up of ₦${formatMoney(amountNumber)} has been submitted successfully.`}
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
      </DialogContent>
    </Dialog>
  );
}
