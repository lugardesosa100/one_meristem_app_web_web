"use client";

import { useMemo } from "react";
import { BrushCleaning } from "lucide-react";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogBody,
  SideDialogFooter,
} from "@/components/ui/side-dialog";
import type { MyInvestmentItem } from "@/lib/types/wealth";

interface Investment {
  id: string;
  fundName: string;
  status: "Ongoing" | "Matured" | "Pending";
  amount: string;
  currency: string;
  portfolioWeight: string;
}

function getStatusStyles(status: string) {
  switch (status) {
    case "Ongoing":
      return "bg-mwml-purple-50 text-meristem-grey-975";
    case "Matured":
      return "bg-secondary-purple-50 text-secondary-purple-500";
    case "Pending":
      return "bg-warning-50 text-warning";
    default:
      return "bg-meristem-grey-75 text-meristem-grey-500";
  }
}

interface InvestmentsSideDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  investments: MyInvestmentItem[];
  onInvestmentClick?: (placementId: string) => void;
}

function resolveStatus(status: string): "Ongoing" | "Matured" | "Pending" {
  const s = status.toLowerCase();
  if (s === "matured") return "Matured";
  if (s === "pending") return "Pending";
  return "Ongoing";
}

function formatAmount(amount: number): string {
  return (amount ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function mapCurrency(currencyId?: string): string {
  switch (currencyId?.toUpperCase()) {
    case "NGN": return "₦";
    case "USD": return "$";
    case "GBP": return "£";
    case "EUR": return "€";
    default: return "₦";
  }
}

function mapInvestments(items: MyInvestmentItem[]): Investment[] {
  const total = items.reduce((sum, i) => sum + (i.investmentAmount ?? i.amount ?? 0), 0);
  return items.map((item) => {
    const amt = item.investmentAmount ?? item.amount ?? 0;
    return {
      id: item.placementId,
      fundName: item.productDescription ?? item.name ?? "",
      status: resolveStatus(item.status),
      amount: formatAmount(amt),
      currency: mapCurrency(item.currencyId),
      portfolioWeight: total > 0
        ? `${((amt / total) * 100).toFixed(2)}%`
        : "0%",
    };
  });
}

export function InvestmentsSideDialog({
  open,
  onOpenChange,
  investments,
  onInvestmentClick,
}: InvestmentsSideDialogProps) {
  const mapped = useMemo(() => mapInvestments(investments), [investments]);
  return (
    <SideDialog open={open} onOpenChange={onOpenChange}>
      <SideDialogContent>
        <SideDialogHeader>
          <SideDialogTitle>My Investments</SideDialogTitle>
        </SideDialogHeader>
        <SideDialogBody>
          {mapped.length === 0 ? (
            <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-meristem-grey-175 bg-meristem-grey-75/40 px-6 text-center dark:border-dark-300 dark:bg-dark-600/40">
              <div className="flex size-12 items-center justify-center rounded-full bg-meristem-grey-150 dark:bg-dark-500">
                <BrushCleaning size={20} strokeWidth={1.5} className="text-meristem-grey-425 dark:text-dark-200" />
              </div>
              <p className="text-sm font-light text-meristem-grey-425 dark:text-dark-200">
                No investments available for this dependent yet.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {mapped.map((investment) => (
                <div
                  key={investment.id}
                  className="overflow-hidden rounded-xl border border-meristem-grey-150 dark:border-dark-300 cursor-pointer hover:border-[var(--subsidiary-200)] dark:hover:border-dark-200 transition-colors"
                  onClick={() => onInvestmentClick?.(investment.id)}
                >
                  <div className="flex items-center justify-between gap-2 px-3 pt-2.5 pb-1.5 sm:px-3.5 sm:pt-3 sm:pb-2">
                    <div className="flex items-center gap-1.5 min-w-0 sm:gap-2">
                      <span className="text-xs font-light text-meristem-grey-425 sm:text-sm dark:text-white">
                        {investment.fundName}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-1.5 py-0.5 text-[8px] font-light sm:px-2 sm:text-[10px] ${getStatusStyles(
                          investment.status
                        )}`}
                      >
                        {investment.status}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs font-normal text-meristem-grey-975 sm:text-sm dark:text-white">
                      {investment.currency} {investment.amount}
                    </span>
                  </div>
                  <div className="flex items-center rounded-lg justify-between m-1.5 bg-neutral-100 px-3 py-1.5 sm:m-2 sm:px-3.5 sm:py-2 dark:bg-dark-500">
                    <span className="text-[10px] font-light text-meristem-grey-400 sm:text-xs dark:text-dark-200">
                      Portfolio Weight
                    </span>
                    <span className="text-[10px] font-normal text-meristem-grey-425 sm:text-xs dark:text-dark-100">
                      {investment.portfolioWeight}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SideDialogBody>
        {mapped.length > 0 ? (
          <SideDialogFooter>
            <button className="w-full rounded-xl bg-meristem-grey-900 py-3.5 text-sm font-normal text-white transition-colors hover:bg-meristem-grey-800 dark:bg-dark-100 dark:text-dark-800 dark:hover:bg-dark-50">
              Request Portfolio Statement
            </button>
          </SideDialogFooter>
        ) : null}
      </SideDialogContent>
    </SideDialog>
  );
}
