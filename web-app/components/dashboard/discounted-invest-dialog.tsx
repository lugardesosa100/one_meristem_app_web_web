"use client";

import { useCallback, useMemo, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { ArrowLeft, Info, Loader2, Minus, Plus, X } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useWalletStore } from "@/store";
import { useDiscountedPreview, useDiscountedPurchase } from "@/hooks/use-wealth";
import { handleApiError } from "@/lib/axios";
import { successCheckBackgroundSpinTransition } from "@/components/dashboard/animation-variants";
import type { DiscountedPrefix } from "@/lib/api/discounted-instrument";
import type {
  DiscountedProduct,
  DiscountedPreviewData,
} from "@/lib/types/wealth";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const REINVEST_PRESETS = [10, 25, 50, 100] as const;

function formatMoney(n: number) {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatAmountInputDigits(digits: string): string {
  if (!digits) return "";
  const n = parseInt(digits, 10);
  if (!Number.isFinite(n) || n === 0) return digits === "" ? "" : "0";
  return n.toLocaleString("en-US");
}

function digitsOnly(s: string): string {
  return s.replace(/\D/g, "");
}

function clampPct(n: number): number {
  return Math.min(100, Math.max(0, n));
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const PREVIEW_ROW_LABELS: Record<string, string> = {
  matures: "Matures",
  tenor: "Tenor",
  maturity: "Maturity Date",
  rate: "Rate",
  netInterest: "Net Interest",
  grossInterest: "Gross Interest",
  reInvestmentPercentage: "Reinvestment %",
  settlement: "Settlement",
  discountRate: "Discount Rate",
  amount: "Amount",
  faceValue: "Face Value",
  consideration: "Consideration",
  totalConsideration: "Total Consideration",
};

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */

interface DiscountedInvestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: DiscountedProduct;
  prefix: DiscountedPrefix;
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export function DiscountedInvestDialog({
  open,
  onOpenChange,
  product,
  prefix,
}: DiscountedInvestDialogProps) {
  const { availableBalance, symplusAccountNo } = useWalletStore();

  const [flowStep, setFlowStep] = useState<"amount" | "summary" | "preview" | "success">("amount");
  const [amountDigits, setAmountDigits] = useState("");
  const [reinvestEnabled, setReinvestEnabled] = useState(true);
  const [pctInput, setPctInput] = useState("100");
  const [previewData, setPreviewData] = useState<DiscountedPreviewData | null>(null);

  const { mutate: previewDiscounted, isPending: isPreviewing } = useDiscountedPreview(prefix);
  const { mutate: purchaseDiscounted, isPending: isPurchasing } = useDiscountedPurchase(prefix);

  const amountNumber = useMemo(() => {
    const n = parseInt(amountDigits || "0", 10);
    return Number.isFinite(n) ? n : 0;
  }, [amountDigits]);

  const displayAmount = useMemo(() => {
    if (amountDigits === "") return "";
    return formatAmountInputDigits(amountDigits);
  }, [amountDigits]);

  const amountPlaceholder = "1,000";

  const walletDisplay = useMemo(
    () =>
      availableBalance.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [availableBalance],
  );

  const reinvestPct = useMemo(() => {
    const n = parseInt(pctInput, 10);
    if (pctInput.trim() === "" || !Number.isFinite(n)) return 0;
    return clampPct(n);
  }, [pctInput]);

  const onAmountChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const d = digitsOnly(e.target.value);
    if (d === "") {
      setAmountDigits("");
      return;
    }
    setAmountDigits(String(parseInt(d, 10)));
  }, []);

  const onPctChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const v = digitsOnly(e.target.value).slice(0, 3);
    setPctInput(v);
  }, []);

  const onPctBlur = useCallback(() => {
    setPctInput((s) => {
      if (s.trim() === "") return "0";
      return String(clampPct(parseInt(s, 10) || 0));
    });
  }, []);

  const bumpReinvest = useCallback((delta: number) => {
    setPctInput((s) => String(clampPct((parseInt(s, 10) || 0) + delta)));
  }, []);

  const setPresetPct = useCallback((pct: number) => {
    setPctInput(String(pct));
  }, []);

  const canContinue =
    amountNumber <= availableBalance &&
    amountNumber > 0;

  const handleDialogOpenChange = useCallback(
    (v: boolean) => {
      if (!v) {
        setTimeout(() => {
          setFlowStep("amount");
          setAmountDigits("");
          setPreviewData(null);
          setReinvestEnabled(true);
          setPctInput("100");
        }, 300);
      }
      onOpenChange(v);
    },
    [onOpenChange],
  );

  const handleAmountContinue = useCallback(() => {
    setFlowStep("summary");
  }, []);

  const handleSummaryContinue = useCallback(() => {
    const today = new Date().toISOString().split("T")[0];
    previewDiscounted(
      {
        instrumentId: product.instrumentId,
        faceValueAmount: amountNumber,
        effectiveDate: today,
      },
      {
        onSuccess: (res) => {
          setPreviewData(res.data);
          setFlowStep("preview");
        },
        onError: (error) => {
          const apiError = handleApiError(error);
          toast.error(apiError.message);
        },
      },
    );
  }, [product.instrumentId, amountNumber, previewDiscounted]);

  const handlePreviewContinue = useCallback(() => {
    const today = new Date().toISOString().split("T")[0];
    purchaseDiscounted(
      {
        instrumentId: product.instrumentId,
        facevalueAmount: amountNumber,
        effectiveDate: today,
        creditAccountId: symplusAccountNo ?? "",
      },
      {
        onSuccess: () => {
          setFlowStep("success");
        },
        onError: (error) => {
          const apiError = handleApiError(error);
          toast.error(apiError.message);
        },
      },
    );
  }, [product.instrumentId, amountNumber, symplusAccountNo, purchaseDiscounted]);

  const handleSuccessOkay = useCallback(() => {
    handleDialogOpenChange(false);
  }, [handleDialogOpenChange]);

  const productTitle = useMemo(() => {
    const prefixLabel = prefix === "mtlip" ? "MTLIP" : "Direct Bid";
    return prefixLabel;
  }, [prefix]);

  /* ── Summary rows for the Buy screen ── */
  const summaryRows = useMemo(() => {
    const rows: { label: string; value: string }[] = [
      { label: "Fund Name", value: `Meristem ${productTitle}` },
      { label: "Instrument", value: product.instrumentDescription },
      { label: "Amount", value: `₦ ${formatMoney(amountNumber)}` },
      { label: "Maturity Date", value: formatDate(product.maturityDate) },
    ];

    return rows;
  }, [productTitle, product, amountNumber]);

  /* ── Preview rows from API ── */
  const previewRows = useMemo(() => {
    if (!previewData) return [];
    return (Object.entries(previewData) as [string, string | number][])
      .filter(([, v]) => v != null && v !== "")
      .map(([key, value]) => ({
        label: PREVIEW_ROW_LABELS[key] ?? key,
        value: String(value),
      }));
  }, [previewData]);

  /* ── Info rows shown below the amount input ── */
  const rateInfoRows = useMemo(() => {
    return [
      { label: "Instrument", value: product.instrumentDescription },
      { label: "Maturity Date", value: formatDate(product.maturityDate) },
    ].filter((r) => r.value && r.value !== "—");
  }, [product]);

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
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
        {flowStep === "amount" && (
          <AmountPhase
            walletDisplay={walletDisplay}
            displayAmount={displayAmount}
            amountPlaceholder={amountPlaceholder}
            onAmountChange={onAmountChange}
            rateInfoRows={rateInfoRows}
            reinvestEnabled={reinvestEnabled}
            setReinvestEnabled={setReinvestEnabled}
            pctInput={pctInput}
            reinvestPct={reinvestPct}
            onPctChange={onPctChange}
            onPctBlur={onPctBlur}
            bumpReinvest={bumpReinvest}
            setPresetPct={setPresetPct}
            canContinue={canContinue}
            onBack={() => handleDialogOpenChange(false)}
            onContinue={handleAmountContinue}
          />
        )}

        {flowStep === "summary" && (
          <SummaryPhase
            productTitle={productTitle}
            rows={summaryRows}
            isPreviewing={isPreviewing}
            onClose={() => handleDialogOpenChange(false)}
            onContinue={handleSummaryContinue}
          />
        )}

        {flowStep === "preview" && (
          <PreviewPhase
            rows={previewRows}
            isPurchasing={isPurchasing}
            onClose={() => handleDialogOpenChange(false)}
            onContinue={handlePreviewContinue}
          />
        )}

        {flowStep === "success" && (
          <SuccessPhase
            amount={amountNumber}
            onOkay={handleSuccessOkay}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  Amount Phase                                                       */
/* ------------------------------------------------------------------ */

function AmountPhase({
  walletDisplay,
  displayAmount,
  amountPlaceholder,
  onAmountChange,
  rateInfoRows,
  reinvestEnabled,
  setReinvestEnabled,
  pctInput,
  reinvestPct,
  onPctChange,
  onPctBlur,
  bumpReinvest,
  setPresetPct,
  canContinue,
  onBack,
  onContinue,
}: {
  walletDisplay: string;
  displayAmount: string;
  amountPlaceholder: string;
  onAmountChange: (e: ChangeEvent<HTMLInputElement>) => void;
  rateInfoRows: { label: string; value: string }[];
  reinvestEnabled: boolean;
  setReinvestEnabled: (v: boolean) => void;
  pctInput: string;
  reinvestPct: number;
  onPctChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onPctBlur: () => void;
  bumpReinvest: (delta: number) => void;
  setPresetPct: (pct: number) => void;
  canContinue: boolean;
  onBack: () => void;
  onContinue: () => void;
}) {
  return (
    <div className="max-h-[calc(100dvh-32px)] overflow-y-auto overscroll-contain px-8 pb-8 pt-8">
      <button
        type="button"
        onClick={onBack}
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
          Amount To Invest
        </h2>
      </DialogTitle>

      <div
        className={cn(
          "mt-6 flex items-center justify-between rounded-lg bg-meristem-grey-75 px-4 py-3.5",
          "dark:bg-dark-550",
        )}
      >
        <span className="font-sans text-sm font-normal text-meristem-grey-425 dark:text-dark-200">
          Wallet Balance
        </span>
        <span className="font-sans text-sm font-normal tabular-nums text-meristem-grey-650 dark:text-dark-100">
          ₦ {walletDisplay}
        </span>
      </div>

      <div className="mt-10 flex flex-col items-center">
        <label className="sr-only" htmlFor="discounted-invest-amount">
          Investment amount
        </label>
        <div className="relative w-full text-center">
          <input
            id="discounted-invest-amount"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={displayAmount}
            onChange={onAmountChange}
            placeholder={amountPlaceholder}
            className={cn(
              "w-full border-0 bg-transparent text-center font-sans text-4xl font-light tracking-tight",
              "text-meristem-grey-650 placeholder:font-light placeholder:text-meristem-grey-300",
              "caret-meristem-grey-900 outline-none focus:ring-0 md:text-5xl",
              "dark:text-dark-100 dark:caret-dark-100 dark:placeholder:text-dark-400",
            )}
          />
        </div>
      </div>

      {/* Rate info cards */}
      {rateInfoRows.length > 0 && (
        <div
          className={cn(
            "mt-8 overflow-hidden rounded-[8px] bg-meristem-grey-350",
            "dark:bg-dark-550",
          )}
        >
          {rateInfoRows.map((row, i) => (
            <div
              key={row.label}
              className={cn(
                "flex items-start justify-between gap-4 px-4 py-3 font-sans text-sm font-light",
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
      )}

      {/* Reinvest dividend */}
      <div className="mt-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="font-sans text-sm font-normal text-meristem-grey-425 dark:text-dark-100">
              Reinvest Dividend
            </span>
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center justify-center outline-none"
                    aria-label="What is reinvest dividend?"
                  >
                    <Info className="size-4 text-meristem-grey-350 dark:text-dark-300" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-[260px] text-xs">
                  Automatically reinvest your returns at maturity.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={reinvestEnabled}
            onClick={() => setReinvestEnabled(!reinvestEnabled)}
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors",
              reinvestEnabled
                ? "bg-[var(--color-mwml-purple-900)]"
                : "bg-meristem-grey-200 dark:bg-dark-500",
            )}
          >
            <span
              className={cn(
                "pointer-events-none inline-block size-5 rounded-full bg-white shadow-sm transition-transform",
                reinvestEnabled ? "translate-x-[22px]" : "translate-x-[2px]",
              )}
            />
          </button>
        </div>

        {reinvestEnabled && (
          <>
            <p className="mt-4 font-sans text-sm font-normal text-meristem-grey-425 dark:text-dark-200">
              Reinvestment Percentage
            </p>
            <div className="mt-4 flex items-center justify-between md:justify-center md:gap-6">
              <button
                type="button"
                onClick={() => bumpReinvest(-1)}
                disabled={reinvestPct <= 0}
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full bg-[#F4EEF6] transition-opacity hover:opacity-90 md:size-12",
                  "disabled:pointer-events-none disabled:opacity-40",
                  "dark:bg-dark-600 dark:hover:opacity-95",
                )}
                aria-label="Decrease"
              >
                <Minus className="size-4 text-meristem-grey-275 md:size-5 dark:text-meristem-grey-400" strokeWidth={1.5} />
              </button>
              <div className="flex items-center justify-center gap-0.5">
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  aria-label="Reinvestment percentage"
                  value={pctInput}
                  onChange={onPctChange}
                  onBlur={onPctBlur}
                  className={cn(
                    "w-17 border-0 bg-transparent text-center font-sans text-3xl font-light tabular-nums",
                    "text-meristem-grey-650 outline-none focus:ring-0 dark:text-dark-100",
                  )}
                />
                <span className="font-sans text-3xl font-light text-meristem-grey-650 dark:text-dark-100">
                  %
                </span>
              </div>
              <button
                type="button"
                onClick={() => bumpReinvest(1)}
                disabled={reinvestPct >= 100}
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full bg-[#F4EEF6] transition-opacity hover:opacity-90 md:size-12",
                  "disabled:pointer-events-none disabled:opacity-40",
                  "dark:bg-dark-600 dark:hover:opacity-95",
                )}
                aria-label="Increase"
              >
                <Plus className="size-4 text-meristem-grey-275 md:size-5 dark:text-meristem-grey-400" strokeWidth={1.5} />
              </button>
            </div>
            <div className="mt-6 grid grid-cols-4 gap-2 md:mt-8">
              {REINVEST_PRESETS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setPresetPct(pct)}
                  className={cn(
                    "h-9 rounded-lg bg-meristem-grey-75 font-sans text-xs font-medium text-meristem-grey-650 md:h-10",
                    "transition-colors hover:bg-meristem-grey-120 dark:bg-dark-550 dark:text-dark-100 dark:hover:bg-dark-500",
                    reinvestPct === pct &&
                      "bg-meristem-grey-150 ring-2 ring-meristem-grey-300 dark:bg-dark-500 dark:ring-dark-400",
                  )}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <button
        type="button"
        disabled={!canContinue}
        onClick={onContinue}
        className={cn(
          "mt-14 h-[52px] w-full rounded-xl font-sans text-sm font-semibold text-white transition-colors",
          "bg-dark-750 hover:bg-meristem-grey-900 disabled:cursor-not-allowed disabled:opacity-50",
          "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
        )}
      >
        Continue
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Summary Phase (Buy MTLIP)                                          */
/* ------------------------------------------------------------------ */

function SummaryPhase({
  productTitle,
  rows,
  isPreviewing,
  onClose,
  onContinue,
}: {
  productTitle: string;
  rows: { label: string; value: string }[];
  isPreviewing: boolean;
  onClose: () => void;
  onContinue: () => void;
}) {
  return (
    <>
      <DialogTitle className="sr-only">Buy {productTitle} — summary</DialogTitle>
      <div className="flex h-full min-h-0 flex-col">
        <button
          type="button"
          onClick={onClose}
          className={cn(
            "absolute right-5 top-5 z-20 flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
            "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
          )}
          aria-label="Close"
        >
          <X className="size-5 text-meristem-grey-650 dark:text-dark-100" />
        </button>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4 pt-[92px]">
          <h2 className="pr-12 font-sans text-2xl font-medium leading-none text-meristem-grey-650 dark:text-dark-100">
            Buy {productTitle}
          </h2>

          <div
            className={cn(
              "mt-14 overflow-hidden rounded-[8px] bg-meristem-grey-350",
              "dark:bg-dark-550",
            )}
          >
            {rows.map((row, i) => (
              <div
                key={row.label}
                className={cn(
                  "flex items-start justify-between gap-4 px-4 py-3.5 font-sans text-sm font-light",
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
        </div>
        <div className="shrink-0 px-6 pb-10 pt-2">
          <button
            type="button"
            onClick={onContinue}
            disabled={isPreviewing}
            className={cn(
              "flex h-[52px] w-full items-center justify-center rounded-xl font-sans text-sm font-semibold text-white",
              "bg-dark-750 transition-colors hover:bg-meristem-grey-900 disabled:cursor-not-allowed disabled:opacity-50",
              "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
            )}
          >
            {isPreviewing ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              "Continue"
            )}
          </button>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Preview Phase (Trade Evaluation)                                   */
/* ------------------------------------------------------------------ */

function PreviewPhase({
  rows,
  isPurchasing,
  onClose,
  onContinue,
}: {
  rows: { label: string; value: string }[];
  isPurchasing: boolean;
  onClose: () => void;
  onContinue: () => void;
}) {
  return (
    <>
      <DialogTitle className="sr-only">Trade Evaluation</DialogTitle>
      <div className="flex h-full min-h-0 flex-col">
        <button
          type="button"
          onClick={onClose}
          className={cn(
            "absolute right-5 top-5 z-20 flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
            "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
          )}
          aria-label="Close"
        >
          <X className="size-5 text-meristem-grey-650 dark:text-dark-100" />
        </button>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4 pt-[92px]">
          <h2 className="pr-12 font-sans text-2xl font-medium leading-none text-meristem-grey-650 dark:text-dark-100">
            Trade Evaluation
          </h2>

          <div
            className={cn(
              "mt-14 overflow-hidden rounded-[8px] bg-meristem-grey-350 px-4",
              "dark:bg-dark-550",
            )}
          >
            {rows.map((row, i) => (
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
        </div>
        <div className="shrink-0 px-6 pb-10 pt-2">
          <button
            type="button"
            onClick={onContinue}
            disabled={isPurchasing}
            className={cn(
              "flex h-[52px] w-full items-center justify-center rounded-xl font-sans text-sm font-semibold text-white",
              "bg-dark-750 transition-colors hover:bg-meristem-grey-900 disabled:cursor-not-allowed disabled:opacity-50",
              "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
            )}
          >
            {isPurchasing ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              "Continue"
            )}
          </button>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Success Phase                                                      */
/* ------------------------------------------------------------------ */

function SuccessPhase({
  amount,
  onOkay,
}: {
  amount: number;
  onOkay: () => void;
}) {
  return (
    <>
      <DialogTitle className="sr-only">Payment successful</DialogTitle>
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
                  <Image
                    src="/svgs/success-check-background.svg"
                    alt=""
                    width={240}
                    height={240}
                    className="size-[240px] max-w-none object-contain"
                  />
                </motion.div>
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <Image
                    src="/svgs/success-checkmark.svg"
                    alt=""
                    width={112}
                    height={112}
                    className="relative z-10 size-[112px] object-contain"
                  />
                </div>
              </div>

              <h3 className="mt-5 font-sans text-2xl font-medium leading-none text-meristem-grey-650 dark:text-dark-100">
                Success
              </h3>
              <p className="mt-2 max-w-sm font-sans text-base font-light leading-relaxed text-meristem-grey-425 dark:text-dark-200">
                Your payment of{" "}
                <span className="font-normal text-meristem-grey-650 dark:text-dark-100">
                  ₦{formatMoney(amount)}
                </span>{" "}
                was successful and will be reflected in your wallet shortly
              </p>
            </div>
          </div>
        </div>
        <div className="shrink-0 px-6 pb-10 pt-2">
          <button
            type="button"
            onClick={onOkay}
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
  );
}
