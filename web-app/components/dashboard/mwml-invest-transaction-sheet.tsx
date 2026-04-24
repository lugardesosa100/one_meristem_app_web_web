"use client";

import { useCallback, useState } from "react";
import { X, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { successCheckBackgroundSpinTransition } from "@/components/dashboard/animation-variants";
import { useFixedDepositPreview, useFixedDepositCreate, useEthicalEarningsPreview, useEthicalEarningsCreate, useMoneyMarketFundPreview, useMoneyMarketFundSubscribe, useEquityMarketFundPreview, useEquityMarketFundSubscribe, useFixedIncomeFundPreview, useFixedIncomeFundSubscribe } from "@/hooks/use-wealth";
import { useWalletStore, useAuthStore } from "@/store";
import { handleApiError } from "@/lib/axios";
import { InvestmentProductType, INTEGRATED_PRODUCT_TYPES } from "@/lib/enums";
import type { FixedDepositPreviewData, EthicalEarningsPreviewData, MoneyMarketFundPreviewData, EquityMarketFundPreviewData, FixedIncomeFundPreviewData } from "@/lib/types/wealth";

export interface MwmlInvestOrderDraft {
  amount: number;
  reinvestmentPercent: number;
  /** Whether the Reinvest Dividend toggle is on */
  reinvestEnabled: boolean;
  /** Selected tenor in days (for fixed deposits) */
  tenorDays?: number;
}

interface MwmlInvestTransactionSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: MwmlInvestOrderDraft | null;
  /** e.g. "Money Market Fund" — title becomes "Buy {productTitle}" */
  productTitle: string;
  /** Full fund name in summary row */
  fundDisplayName: string;
  navPerUnit: number;
  /** Backend core fund ID for preview/create calls */
  coreFundId: string;
  /** Backend core product ID for preview/create calls */
  coreProductId: string;
  /** Which product category this investment belongs to */
  productType?: InvestmentProductType;
  /** Optional customer ID to override the default authenticated customer for subscriptions */
  customerIdOverride?: string | null;
  onSuccessOkay: () => void;
}

function formatMoney(n: number) {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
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
  // Money Market Fund preview labels
  fundId: "Fund ID",
  amount: "Amount",
  startDate: "Start Date",
  processingFee: "Processing Fee",
  riskLevel: "Risk Level",
  returnsType: "Returns Type",
  effectiveYield: "Effective Yield",
  grossYield: "Gross Yield",
  minimumInvestment: "Minimum Investment",
  investmentDenomination: "Investment Denomination",
  // Equity Market Fund preview labels
  units: "Units",
  bid: "Bid",
  offer: "Offer",
  minimumUnits: "Minimum Units",
};

export function MwmlInvestTransactionSheet({
  open,
  onOpenChange,
  order,
  productTitle,
  fundDisplayName,
  navPerUnit,
  coreFundId,
  coreProductId,
  productType,
  customerIdOverride,
  onSuccessOkay,
}: MwmlInvestTransactionSheetProps) {
  const [phase, setPhase] = useState<"summary" | "preview" | "success">(
    "summary",
  );
  const [previewData, setPreviewData] =
    useState<FixedDepositPreviewData | EthicalEarningsPreviewData | MoneyMarketFundPreviewData | EquityMarketFundPreviewData | FixedIncomeFundPreviewData | null>(null);

  const { symplusAccountNo } = useWalletStore();
  const { user } = useAuthStore();
  const resolvedCustomerId = customerIdOverride ?? user?.middlewareCustomerId ?? "";

  const { mutate: previewDeposit, isPending: isPreviewing } =
    useFixedDepositPreview();
  const { mutate: createDeposit, isPending: isCreating } =
    useFixedDepositCreate();
  const { mutate: previewEthical, isPending: isPreviewingEthical } =
    useEthicalEarningsPreview();
  const { mutate: createEthical, isPending: isCreatingEthical } =
    useEthicalEarningsCreate();
  const { mutate: previewMMF, isPending: isPreviewingMMF } =
    useMoneyMarketFundPreview();
  const { mutate: subscribeMMF, isPending: isSubscribingMMF } =
    useMoneyMarketFundSubscribe();
  const { mutate: previewEMF, isPending: isPreviewingEMF } =
    useEquityMarketFundPreview();
  const { mutate: subscribeEMF, isPending: isSubscribingEMF } =
    useEquityMarketFundSubscribe();
  const { mutate: previewFIF, isPending: isPreviewingFIF } =
    useFixedIncomeFundPreview();
  const { mutate: subscribeFIF, isPending: isSubscribingFIF } =
    useFixedIncomeFundSubscribe();

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) {
        setPhase("summary");
        setPreviewData(null);
      }
      onOpenChange(next);
    },
    [onOpenChange],
  );

  const handleSummaryOk = useCallback(() => {
    if (!order) return;

    // Only call preview for integrated product types
    if (!productType || !INTEGRATED_PRODUCT_TYPES.has(productType)) {
      toast.info("This investment type is not yet available for booking.");
      return;
    }

    if (productType === InvestmentProductType.FIXED_DEPOSIT) {
      const today = new Date().toISOString().split("T")[0];
      previewDeposit(
        {
          fundId: coreFundId,
          productId: coreProductId,
          effectiveDate: today,
          amount: order.amount,
          tenorDays: order.tenorDays ?? 0,
          customerId: customerIdOverride ?? resolvedCustomerId,
          reInvestmentPercentage: String(order.reinvestmentPercent),
        },
        {
          onSuccess: (res) => {
            setPreviewData(res.data);
            setPhase("preview");
          },
          onError: (error) => {
            const apiError = handleApiError(error);
            toast.error(apiError.message);
          },
        },
      );
    } else if (productType === InvestmentProductType.ETHICAL_EARNINGS) {
      const today = new Date().toISOString().split("T")[0];
      previewEthical(
        {
          fundId: coreFundId,
          productId: coreProductId,
          effectiveDate: today,
          amount: order.amount,
          tenorDays: order.tenorDays ?? 0,
        },
        {
          onSuccess: (res) => {
            setPreviewData(res.data);
            setPhase("preview");
          },
          onError: (error) => {
            const apiError = handleApiError(error);
            toast.error(apiError.message);
          },
        },
      );
    } else if (productType === InvestmentProductType.MUTUAL_FUND) {
      previewMMF(
        {
          fundId: coreFundId,
          amount: order.amount,
        },
        {
          onSuccess: (res) => {
            setPreviewData(res.data);
            setPhase("preview");
          },
          onError: (error) => {
            const apiError = handleApiError(error);
            toast.error(apiError.message);
          },
        },
      );
    } else if (productType === InvestmentProductType.EQUITY_MARKET_FUND) {
      const units = navPerUnit > 0 ? order.amount / navPerUnit : 0;
      previewEMF(
        {
          fundId: coreFundId,
          units,
        },
        {
          onSuccess: (res) => {
            setPreviewData(res.data);
            setPhase("preview");
          },
          onError: (error) => {
            const apiError = handleApiError(error);
            toast.error(apiError.message);
          },
        },
      );
    } else if (productType === InvestmentProductType.FIXED_INCOME_FUND) {
      const units = navPerUnit > 0 ? order.amount / navPerUnit : 0;
      previewFIF(
        {
          fundId: coreFundId,
          units,
        },
        {
          onSuccess: (res) => {
            setPreviewData(res.data);
            setPhase("preview");
          },
          onError: (error) => {
            const apiError = handleApiError(error);
            toast.error(apiError.message);
          },
        },
      );
    }
  }, [order, productType, coreFundId, coreProductId, customerIdOverride, resolvedCustomerId, previewDeposit, previewEthical, previewMMF, previewEMF, previewFIF, navPerUnit]);

  const handlePreviewContinue = useCallback(() => {
    if (!order || !symplusAccountNo) return;

    if (productType === InvestmentProductType.FIXED_DEPOSIT) {
      const today = new Date().toISOString().split("T")[0];
      createDeposit(
        {
          productId: coreProductId,
          symplusAccountNo,
          date: today,
          tenorInDays: order.tenorDays ?? 0,
          amount: order.amount,
          rollover: order.reinvestEnabled ? "1" : "0",
          reInvestmentPercentage: String(order.reinvestmentPercent),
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
    } else if (productType === InvestmentProductType.ETHICAL_EARNINGS) {
      const today = new Date().toISOString().split("T")[0];
      createEthical(
        {
          productId: coreProductId,
          symplusAccountNo,
          date: today,
          tenorInDays: order.tenorDays ?? 0,
          amount: order.amount,
          rollover: order.reinvestEnabled ? "1" : "0",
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
    } else if (productType === InvestmentProductType.MUTUAL_FUND) {
      subscribeMMF(
        {
          payload: {
            fundId: coreFundId,
            amount: order.amount,
            reinvest: order.reinvestEnabled ? "Yes" : "No",
            reinvestPercentage: order.reinvestEnabled ? String(order.reinvestmentPercent) : "0",
          },
          customerId: customerIdOverride ?? undefined,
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
    } else if (productType === InvestmentProductType.EQUITY_MARKET_FUND) {
      const units = navPerUnit > 0 ? order.amount / navPerUnit : 0;
      subscribeEMF(
        {
          payload: {
            fundId: coreFundId,
            units,
            reinvest: order.reinvestEnabled ? "Yes" : "No",
            reinvestPercentage: order.reinvestEnabled ? String(order.reinvestmentPercent) : "0",
          },
          customerId: customerIdOverride ?? undefined,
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
    } else if (productType === InvestmentProductType.FIXED_INCOME_FUND) {
      const units = navPerUnit > 0 ? order.amount / navPerUnit : 0;
      subscribeFIF(
        {
          payload: {
            fundId: coreFundId,
            units,
            reinvest: order.reinvestEnabled ? "Yes" : "No",
            reinvestPercentage: order.reinvestEnabled ? String(order.reinvestmentPercent) : "0",
          },
          customerId: customerIdOverride ?? undefined,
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
  }, [
    order,
    symplusAccountNo,
    productType,
    coreProductId,
    coreFundId,
    navPerUnit,
    customerIdOverride,
    createDeposit,
    createEthical,
    subscribeMMF,
    subscribeEMF,
    subscribeFIF,
  ]);

  const handleSuccessOkay = useCallback(() => {
    setPhase("summary");
    setPreviewData(null);
    onSuccessOkay();
  }, [onSuccessOkay]);

  if (!order) {
    return null;
  }

  const units = navPerUnit > 0 ? order.amount / navPerUnit : 0;
  const unitsDisplay = units.toLocaleString("en-US", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 4,
  });
  const priceDisplay =
    navPerUnit > 0
      ? navPerUnit.toLocaleString("en-US", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 2,
        })
      : "—";

  const previewRows = previewData
    ? (Object.entries(previewData) as [string, string][])
        .filter(([, v]) => v != null && v !== "")
        .map(([key, value]) => ({
          label: PREVIEW_ROW_LABELS[key] ?? key,
          value,
        }))
    : [];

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
        <button
          type="button"
          onClick={() => handleOpenChange(false)}
          className={cn(
            "absolute top-5 z-20 flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
            "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
            phase === "summary" || phase === "preview"
              ? "right-5"
              : "left-5",
          )}
          aria-label="Close"
        >
          <X className="size-5 text-meristem-grey-650 dark:text-dark-100" />
        </button>

        {phase === "summary" ? (
          <>
            <SheetTitle className="sr-only">
              Buy {productTitle} — summary
            </SheetTitle>
            <div className="flex h-full min-h-0 flex-col">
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
                  {(
                    [
                      {
                        label: "Fund Name",
                        value: fundDisplayName,
                      },
                      { label: "Units", value: unitsDisplay },
                      {
                        label: "Price Per Unit",
                        value: `₦ ${priceDisplay}`,
                      },
                      {
                        label: "Amount",
                        value: `₦ ${formatMoney(order.amount)}`,
                      },
                    ] as const
                  ).map((row, i) => (
                    <div
                      key={row.label}
                      className={cn(
                        "flex items-start justify-between gap-4 px-4 py-3.5 font-sans text-sm font-light",
                        i > 0 &&
                          "border-t border-neutral-350 dark:border-dark-300",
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
                  onClick={handleSummaryOk}
                  disabled={isPreviewing || isPreviewingEthical || isPreviewingMMF || isPreviewingEMF || isPreviewingFIF}
                  className={cn(
                    "flex h-[52px] w-full items-center justify-center rounded-xl font-sans text-sm font-semibold text-white",
                    "bg-dark-750 transition-colors hover:bg-meristem-grey-900 disabled:cursor-not-allowed disabled:opacity-50",
                    "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
                  )}
                >
                  {isPreviewing || isPreviewingEthical || isPreviewingMMF || isPreviewingEMF || isPreviewingFIF ? (
                    <Loader2 className="size-5 animate-spin" />
                  ) : (
                    "Continue"
                  )}
                </button>
              </div>
            </div>
          </>
        ) : phase === "preview" ? (
          <>
            <SheetTitle className="sr-only">
              Trade Evaluation
            </SheetTitle>
            <div className="flex h-full min-h-0 flex-col">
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
                  {previewRows.map((row, i) => (
                    <div
                      key={row.label}
                      className={cn(
                        "flex items-start justify-between gap-4 py-3.5 font-sans text-sm font-light",
                        i > 0 &&
                          "border-t border-neutral-350 dark:border-dark-300",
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
                  onClick={handlePreviewContinue}
                  disabled={isCreating || isCreatingEthical || isSubscribingMMF || isSubscribingEMF || isSubscribingFIF}
                  className={cn(
                    "flex h-[52px] w-full items-center justify-center rounded-xl font-sans text-sm font-semibold text-white",
                    "bg-dark-750 transition-colors hover:bg-meristem-grey-900 disabled:cursor-not-allowed disabled:opacity-50",
                    "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
                  )}
                >
                  {isCreating || isCreatingEthical || isSubscribingMMF || isSubscribingEMF || isSubscribingFIF ? (
                    <Loader2 className="size-5 animate-spin" />
                  ) : (
                    "Continue"
                  )}
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <SheetTitle className="sr-only">Payment successful</SheetTitle>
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
                      Your payment of{" "}
                      <span className="font-normal text-meristem-grey-650 dark:text-dark-100">
                        ₦{formatMoney(order.amount)}
                      </span>{" "}
                      was successful and will be reflected in your wallet
                      shortly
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
  );
}
