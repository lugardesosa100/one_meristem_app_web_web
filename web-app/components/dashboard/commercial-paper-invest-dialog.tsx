"use client";

import { useCallback, useMemo, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { ArrowLeft, Loader2, X } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  SideDialog,
  SideDialogContent,
} from "@/components/ui/side-dialog";
import { cn } from "@/lib/utils";
import { useWalletStore } from "@/store";
import { useCommercialPaperPreview, useCommercialPaperPurchase } from "@/hooks/use-wealth";
import { SecurityPinModal } from "@/components/dashboard/security-pin-modal";
import { handleApiError } from "@/lib/axios";
import { successCheckBackgroundSpinTransition } from "@/components/dashboard/animation-variants";
import type {
  IssuerResponse,
  SeriesResponse,
  CommercialPaperPreviewData,
} from "@/lib/types/wealth";

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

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

function buildPreviewRows(data: CommercialPaperPreviewData): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = [];
  if (data.seriesName) rows.push({ label: "Series", value: data.seriesName });
  if (data.tenorDays != null) rows.push({ label: "Tenor (Days)", value: String(data.tenorDays) });
  if (data.discountRate != null) rows.push({ label: "Discount Rate", value: `${data.discountRate.toFixed(2)}%` });
  if (data.yieldRate != null) rows.push({ label: "Yield Rate", value: `${data.yieldRate.toFixed(2)}%` });
  if (data.maturityDate) rows.push({ label: "Maturity Date", value: formatDate(data.maturityDate) });
  if (data.purchaseCostAmount != null) {
    rows.push({ label: "Purchase Cost", value: `₦ ${formatMoney(data.purchaseCostAmount)}` });
  }
  if (data.interestAmountAtMaturity != null) {
    rows.push({ label: "Interest At Maturity", value: `₦ ${formatMoney(data.interestAmountAtMaturity)}` });
  }
  if (data.netInterestAmount != null) {
    rows.push({ label: "Net Interest", value: `₦ ${formatMoney(data.netInterestAmount)}` });
  }
  if (data.managementFee != null) {
    rows.push({ label: "Management Fee", value: `₦ ${formatMoney(data.managementFee)}` });
  }
  if (data.commission != null) rows.push({ label: "Commission", value: `₦ ${formatMoney(data.commission)}` });
  if (data.maturityValue != null) {
    rows.push({ label: "Maturity Value", value: `₦ ${formatMoney(data.maturityValue)}` });
  }
  if (data.totalAcquisitionCost != null) {
    rows.push({ label: "Total Acquisition Cost", value: `₦ ${formatMoney(data.totalAcquisitionCost)}` });
  }
  return rows;
}

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */

interface CommercialPaperInvestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  issuer: IssuerResponse;
  series: SeriesResponse;
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export function CommercialPaperInvestDialog({
  open,
  onOpenChange,
  issuer,
  series,
}: CommercialPaperInvestDialogProps) {
  const { availableBalance } = useWalletStore();

  const [flowStep, setFlowStep] = useState<"amount" | "summary" | "preview" | "success">("amount");
  const [amountDigits, setAmountDigits] = useState("");
  const [previewData, setPreviewData] = useState<CommercialPaperPreviewData | null>(null);
  const [pinOpen, setPinOpen] = useState(false);

  const { mutate: previewCommercialPaper, isPending: isPreviewing } = useCommercialPaperPreview();
  const { mutate: purchaseCommercialPaper, isPending: isPurchasing } = useCommercialPaperPurchase();

  const productId = series.coreProductId ?? "";
  const minimumSubscription = series.minimumSubscription ?? 0;

  const amountNumber = useMemo(() => {
    const n = parseInt(amountDigits || "0", 10);
    return Number.isFinite(n) ? n : 0;
  }, [amountDigits]);

  const displayAmount = useMemo(() => {
    if (amountDigits === "") return "";
    return formatAmountInputDigits(amountDigits);
  }, [amountDigits]);

  const amountPlaceholder = minimumSubscription > 0 ? formatMoney(minimumSubscription).split(".")[0] : "1,000";

  const walletDisplay = useMemo(
    () =>
      availableBalance.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [availableBalance],
  );

  const onAmountChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const d = digitsOnly(e.target.value);
    if (d === "") {
      setAmountDigits("");
      return;
    }
    setAmountDigits(String(parseInt(d, 10)));
  }, []);

  const canContinue =
    amountNumber <= availableBalance &&
    amountNumber > 0 &&
    (minimumSubscription === 0 || amountNumber >= minimumSubscription);

  const handleDialogOpenChange = useCallback(
    (v: boolean) => {
      if (!v) {
        setTimeout(() => {
          setFlowStep("amount");
          setAmountDigits("");
          setPreviewData(null);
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
    if (!productId) {
      toast.error("This series is missing a product reference. Please try again.");
      return;
    }

    previewCommercialPaper(
      { productId, amount: amountNumber },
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
  }, [productId, amountNumber, previewCommercialPaper]);

  const handlePreviewContinue = useCallback(() => {
    setPinOpen(true);
  }, []);

  const handlePinSuccess = useCallback(() => {
    if (!productId) {
      toast.error("This series is missing a product reference. Please try again.");
      return;
    }

    purchaseCommercialPaper(
      { productId, amount: amountNumber },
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
  }, [productId, amountNumber, purchaseCommercialPaper]);

  const handleSuccessOkay = useCallback(() => {
    handleDialogOpenChange(false);
  }, [handleDialogOpenChange]);

  /* ── Summary rows for the Buy screen ── */
  const summaryRows = useMemo(() => {
    const rows: { label: string; value: string }[] = [
      { label: "Fund Name", value: "Commercial Paper" },
      { label: "Issuer", value: issuer.issuer || "—" },
      { label: "Series", value: series.seriesName || "—" },
      { label: "Amount", value: `₦ ${formatMoney(amountNumber)}` },
    ];
    if (series.maturityDate) {
      rows.push({ label: "Maturity Date", value: formatDate(series.maturityDate) });
    }
    return rows;
  }, [issuer, series, amountNumber]);

  /* ── Preview rows from API ── */
  const previewRows = useMemo(() => {
    if (!previewData) return [];
    return buildPreviewRows(previewData);
  }, [previewData]);

  /* ── Info rows shown below the amount input ── */
  const rateInfoRows = useMemo(() => {
    const rows: { label: string; value: string }[] = [
      { label: "Issuer", value: issuer.issuer || "—" },
      { label: "Series", value: series.seriesName || "—" },
    ];
    if (series.discountRate != null) {
      rows.push({ label: "Discount Rate", value: `${series.discountRate.toFixed(2)}%` });
    }
    if (series.maturityDate) {
      rows.push({ label: "Maturity Date", value: formatDate(series.maturityDate) });
    }
    if (minimumSubscription > 0) {
      rows.push({ label: "Minimum Subscription", value: `₦ ${formatMoney(minimumSubscription)}` });
    }
    return rows.filter((r) => r.value && r.value !== "—");
  }, [issuer, series, minimumSubscription]);

  const inSheet = flowStep === "summary" || flowStep === "preview" || flowStep === "success";

  return (
    <>
      <Dialog open={open && !inSheet} onOpenChange={handleDialogOpenChange}>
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
          <AmountPhase
            walletDisplay={walletDisplay}
            displayAmount={displayAmount}
            amountPlaceholder={amountPlaceholder}
            onAmountChange={onAmountChange}
            rateInfoRows={rateInfoRows}
            canContinue={canContinue}
            onBack={() => handleDialogOpenChange(false)}
            onContinue={handleAmountContinue}
          />
        </DialogContent>
      </Dialog>

      <SideDialog open={open && inSheet} onOpenChange={(v) => { if (!v) handleDialogOpenChange(false); }}>
        <SideDialogContent>
          {flowStep === "summary" && (
            <SummaryPhase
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
        </SideDialogContent>
      </SideDialog>

      <SecurityPinModal
        open={pinOpen}
        onOpenChange={setPinOpen}
        onSuccess={handlePinSuccess}
      />
    </>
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
  canContinue,
  onBack,
  onContinue,
}: {
  walletDisplay: string;
  displayAmount: string;
  amountPlaceholder: string;
  onAmountChange: (e: ChangeEvent<HTMLInputElement>) => void;
  rateInfoRows: { label: string; value: string }[];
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
        <label className="sr-only" htmlFor="commercial-paper-invest-amount">
          Investment amount
        </label>
        <div className="relative w-full text-center">
          <input
            id="commercial-paper-invest-amount"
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
/*  Summary Phase (Buy Commercial Paper)                               */
/* ------------------------------------------------------------------ */

function SummaryPhase({
  rows,
  isPreviewing,
  onClose,
  onContinue,
}: {
  rows: { label: string; value: string }[];
  isPreviewing: boolean;
  onClose: () => void;
  onContinue: () => void;
}) {
  return (
    <>
      <DialogTitle className="sr-only">Buy Commercial Paper — summary</DialogTitle>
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
            Buy Commercial Paper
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
                Your investment of{" "}
                <span className="font-normal text-meristem-grey-650 dark:text-dark-100">
                  ₦{formatMoney(amount)}
                </span>{" "}
                in Commercial Paper was successful and will be reflected in your portfolio shortly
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
