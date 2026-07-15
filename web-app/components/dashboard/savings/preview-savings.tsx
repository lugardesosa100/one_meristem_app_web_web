"use client";

import {
  SideDialogHeader,
  SideDialogTitle,
  SideDialogBody,
  SideDialogFooter,
} from "@/components/ui/side-dialog";

/* ── Types ── */

export interface PreviewSavingsRow {
  label: string;
  value: string;
}

export interface PreviewSavingsProps {
  /** Title shown in the header (e.g. "Preview Savings") */
  title?: string;
  /** Emoji or ReactNode rendered inside the avatar circle */
  icon?: React.ReactNode;
  /** Plan name shown next to the icon (e.g. "House Plan") */
  planName: string;
  /** Key-value rows to display */
  rows: PreviewSavingsRow[];
  /** Label for the primary action button */
  confirmLabel?: string;
  /** Whether the confirm button is disabled */
  isSubmitting?: boolean;
  /** Called when the confirm button is clicked */
  onConfirm: () => void;
}

/* ── Component ── */

export function PreviewSavings({
  title = "Preview Savings",
  icon = "🎯",
  planName,
  rows,
  confirmLabel = "Confirm Savings",
  isSubmitting = false,
  onConfirm,
}: PreviewSavingsProps) {
  return (
    <>
      <SideDialogHeader>
        <SideDialogTitle>{title}</SideDialogTitle>
      </SideDialogHeader>

      <SideDialogBody className="space-y-6">
        {/* Plan name with icon */}
        <div className="-mt-2 flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-full bg-mwml-purple-775 border border-mwml-purple-850 dark:bg-dark-600">
            <span className="text-2xl">{icon}</span>
          </div>
          <span className="text-base font-normal text-meristem-grey-650 dark:text-dark-100">
            {planName}
          </span>
        </div>

        {/* Detail rows */}
        <div className="bg-meristem-grey-350 border-0 rounded-lg divide-y divide-meristem-grey-100 px-4 dark:bg-meristem-grey-350/10 dark:divide-dark-500">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between py-4"
            >
              <span className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                {row.label}
              </span>
              <span className="text-right text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </SideDialogBody>

      <SideDialogFooter>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onConfirm}
          className="w-full rounded-xl bg-meristem-grey-900 py-3.5 text-sm font-normal text-white transition-colors hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-100 dark:text-dark-800 dark:hover:bg-dark-200"
        >
          {confirmLabel}
        </button>
      </SideDialogFooter>
    </>
  );
}
