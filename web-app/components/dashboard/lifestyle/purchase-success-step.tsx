"use client";

import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface SuccessDetailRow {
  label: string;
  value: string;
}

interface PurchaseSuccessStepProps {
  title: string;
  subtitle: string;
  rows: SuccessDetailRow[];
  onDone: () => void;
}

export function PurchaseSuccessStep({ title, subtitle, rows, onDone }: PurchaseSuccessStepProps) {
  return (
    <div className="flex flex-col items-center px-1 py-2 text-center">
      <div className="flex size-[70px] items-center justify-center rounded-full bg-msbl-green-25 dark:bg-msbl-green/10">
        <CheckCircle2 className="size-8 text-msbl-green-750 dark:text-msbl-green" strokeWidth={2.5} />
      </div>
      <h2 className="mt-5 text-lg font-semibold text-meristem-grey-700 dark:text-white">{title}</h2>
      <p className="mt-1.5 text-sm text-meristem-grey-400 dark:text-dark-200">{subtitle}</p>

      <div className="mt-6 w-full divide-y divide-meristem-grey-150 rounded-xl border border-meristem-grey-150 px-4 dark:divide-dark-500 dark:border-dark-500">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 py-3">
            <span className="text-sm text-meristem-grey-400 dark:text-dark-200">{row.label}</span>
            <span className="truncate text-sm font-medium text-meristem-grey-700 dark:text-white">{row.value}</span>
          </div>
        ))}
      </div>

      <Button
        onClick={onDone}
        className="mt-6 h-12 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        Done
      </Button>
    </div>
  );
}
