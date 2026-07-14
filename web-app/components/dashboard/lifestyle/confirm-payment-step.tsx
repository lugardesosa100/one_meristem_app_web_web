"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export interface ConfirmDetailRow {
  label: string;
  value: string;
}

interface ConfirmPaymentStepProps {
  title: string;
  amountLabel: string;
  amount: string;
  rows: ConfirmDetailRow[];
  onConfirm: () => void;
  isSubmitting?: boolean;
  confirmLabel?: string;
}

export function ConfirmPaymentStep({
  title,
  amountLabel,
  amount,
  rows,
  onConfirm,
  isSubmitting = false,
  confirmLabel = "Confirm & Pay",
}: ConfirmPaymentStepProps) {
  return (
    <div className="space-y-6">
      <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">{title}</h2>

      <div className="space-y-1 text-center">
        <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{amountLabel}</p>
        <p className="text-3xl font-light text-meristem-grey-650 dark:text-white sm:text-4xl">{amount}</p>
      </div>

      <div className="divide-y divide-meristem-grey-150 rounded-xl border border-meristem-grey-150 px-4 dark:divide-dark-500 dark:border-dark-500">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 py-3">
            <span className="text-sm text-meristem-grey-400 dark:text-dark-200">{row.label}</span>
            <span className="truncate text-sm font-medium text-meristem-grey-700 dark:text-white">{row.value}</span>
          </div>
        ))}
      </div>

      <Button
        type="button"
        onClick={onConfirm}
        disabled={isSubmitting}
        className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        {isSubmitting ? (
          <>
            <Spinner className="size-4" />
            Processing...
          </>
        ) : (
          confirmLabel 
        )}
      </Button>
    </div>
  );
}
