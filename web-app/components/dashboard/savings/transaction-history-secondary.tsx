"use client";

import { cn } from "@/lib/utils";

type TransactionStatus = "Successful" | "Failed" | "Pending";
type TransactionType = "credit" | "debit";

export interface SecondaryTransaction {
  id: string;
  description: string;
  date: string;
  amount: string;
  currency: string;
  status: TransactionStatus;
  type: TransactionType;
}

interface TransactionHistorySecondaryProps {
  title?: string;
  transactions: SecondaryTransaction[];
  onViewAll?: () => void;
}

export function TransactionHistorySecondary({
  title = "Transaction History",
  transactions,
  onViewAll,
}: TransactionHistorySecondaryProps) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-normal text-meristem-grey-975 dark:text-dark-100">
          {title}
        </h4>
        {transactions.length > 0 && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs font-normal text-meristem-grey-425 underline transition-colors hover:text-mwml-purple-700 dark:text-mwml-purple-400"
          >
            View All
          </button>
        )}
      </div>

      <div className="mt-3 bg-neutral-100 p-3 rounded-lg dark:bg-meristem-grey-350/10">
        {transactions.length === 0 ? (
          <p className="py-6 text-center text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
            No transactions yet
          </p>
        ) : (
          transactions.map((tx, index) => (
            <div
              key={tx.id}
              className={cn(
                "flex items-center gap-3 py-3 -mx-3 px-3",
                index !== transactions.length - 1 && "border-b border-meristem-grey-550 dark:border-meristem-grey-350/20",
              )}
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
          ))
        )}
      </div>
    </div>
  );
}
