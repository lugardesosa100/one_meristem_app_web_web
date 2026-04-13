"use client";

import { cn } from "@/lib/utils";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogBody,
} from "@/components/ui/side-dialog";
import type { SecondaryTransaction } from "./transaction-history-secondary";

interface TransactionHistorySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  transactions: SecondaryTransaction[];
}

export function TransactionHistorySheet({
  open,
  onOpenChange,
  title = "Transaction History",
  transactions,
}: TransactionHistorySheetProps) {
  return (
    <SideDialog open={open} onOpenChange={onOpenChange}>
      <SideDialogContent className="sm:max-w-[484px]">
        <SideDialogHeader>
          <SideDialogTitle>{title}</SideDialogTitle>
        </SideDialogHeader>

        <SideDialogBody>
          {transactions.length === 0 ? (
            <p className="py-10 text-center text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
              No transactions yet
            </p>
          ) : (
            <div className="divide-y divide-meristem-grey-550 rounded-lg bg-[#FBFBFB] p-3 dark:divide-meristem-grey-350/20 dark:bg-meristem-grey-350/10">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center gap-3 py-4 -mx-3 px-3"
                >
                  {/* Icon */}
                  <div
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-full",
                      tx.type === "credit"
                        ? "bg-msbl-green-150 text-msbl-green-750 dark:bg-green-950 dark:text-green-400"
                        : "bg-error-75 text-error dark:bg-red-950 dark:text-red-400",
                    )}
                  >
                    {tx.type === "credit" ? (
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        className="rotate-[-45deg]"
                      >
                        <path
                          d="M3 8h10M8 3l5 5-5 5"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        className="rotate-[45deg]"
                      >
                        <path
                          d="M3 8h10M8 3l5 5-5 5"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>

                  {/* Details */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
                      {tx.description}
                    </p>
                    <p className="mt-0.5 text-xs font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                      {tx.date}
                    </p>
                  </div>

                  {/* Amount & status */}
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-normal text-meristem-grey-900 dark:text-white">
                      {tx.amount}
                    </p>
                    <p
                      className={cn(
                        "mt-0.5 inline-block w-[82px] text-xs font-normal py-1 rounded text-center dark:bg-dark-500/50",
                        tx.status === "Successful" &&
                          "text-msbl-green-750 dark:text-green-400 bg-msbl-green-150",
                        tx.status === "Failed" &&
                          "text-error dark:text-red-400 bg-error-75",
                        tx.status === "Pending" &&
                          "text-amber-500 dark:text-amber-400",
                      )}
                    >
                      {tx.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SideDialogBody>
      </SideDialogContent>
    </SideDialog>
  );
}
