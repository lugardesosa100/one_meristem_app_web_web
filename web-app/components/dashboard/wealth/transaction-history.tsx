"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ArrowUpRight, ArrowDownLeft } from "lucide-react";

type TransactionStatus = "Successful" | "Failed" | "Pending";
type TransactionType = "credit" | "debit";

interface Transaction {
  id: string;
  date: string;
  time: string;
  description: string;
  amount: string;
  currency: string;
  status: TransactionStatus;
  type: TransactionType;
}

interface TransactionHistoryProps {
  transactions: Transaction[];
  title?: string;
  viewAllHref?: string;
  onViewAll?: () => void;
  className?: string;
}

function getStatusStyles(status: TransactionStatus) {
  switch (status) {
    case "Successful":
      return {
        text: "text-msbl-green-750",
        bg: "bg-msbl-green-150",
      };
    case "Failed":
      return {
        text: "text-error",
        bg: "bg-error-75",
      };
    case "Pending":
      return {
        text: "text-warning",
        bg: "bg-warning-50",
      };
  }
}

function getTypeIcon(type: TransactionType) {
  if (type === "credit") {
    return (
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-msbl-green-150 dark:bg-msbl-green/20">
        <ArrowDownLeft className="h-4 w-4 text-msbl-green-750" />
      </div>
    );
  }
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-error-75 dark:bg-error/20">
      <ArrowUpRight className="h-4 w-4 text-error" />
    </div>
  );
}

export function TransactionHistory({
  transactions,
  title = "Transaction History",
  viewAllHref = "#",
  onViewAll,
  className = "",
}: TransactionHistoryProps) {
  return (
    <div className={`${className}`}>
      {/* Header */}
      <div className="mb-5 flex items-center justify-between">
        <h3 className="text-base font-normal text-meristem-grey-650 dark:text-white">
          {title}
        </h3>
        {onViewAll ? (
          <button
            onClick={onViewAll}
            className="text-xs font-medium underline text-[var(--subsidiary-general-green-400)] hover:underline"
          >
            View All
          </button>
        ) : (
          <Link
            href={viewAllHref}
            className="text-xs underline font-medium text-[var(--subsidiary-general-green-400)] hover:underline"
          >
            View All
          </Link>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-xl border border-meristem-grey-150 dark:border-dark-300 lg:block">
        <table className="w-full">
          <thead>
            <tr className="border-b border-meristem-grey-150 bg-neutral dark:border-dark-300 dark:bg-dark-700">
              <th className="px-5 py-3.5 text-left text-xs font-normal text-meristem-grey-500 dark:text-dark-200">
                Date
              </th>
              <th className="px-5 py-3.5 text-left text-xs font-normal text-meristem-grey-500 dark:text-dark-200">
                Description
              </th>
              <th className="px-5 py-3.5 text-right text-xs font-normal text-meristem-grey-500 dark:text-dark-200">
                Amount
              </th>
              <th className="px-5 py-3.5 text-right text-xs font-normal text-meristem-grey-500 dark:text-dark-200">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx, index) => {
              const statusStyles = getStatusStyles(tx.status);
              return (
                <motion.tr
                  key={tx.id}
                  className="border-b border-meristem-grey-150 last:border-b-0 dark:border-dark-300"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2, delay: index * 0.03 }}
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {getTypeIcon(tx.type)}
                      <div>
                        <p className="text-sm font-light text-meristem-grey-600 dark:text-white">
                          {tx.date}
                        </p>
                        <p className="text-xs font-light text-meristem-grey-400 dark:text-dark-200">
                          {tx.time}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-sm font-light text-meristem-grey-425 dark:text-dark-150">
                      {tx.description}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <p className="text-sm font-normal text-meristem-grey-425 dark:text-white">
                      {tx.currency} {tx.amount}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-light ${statusStyles.bg} ${statusStyles.text}`}
                    >
                      {tx.status}
                    </span>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 lg:hidden">
        {transactions.map((tx, index) => {
          const statusStyles = getStatusStyles(tx.status);
          return (
            <motion.div
              key={tx.id}
              className="rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-300"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: index * 0.03 }}
            >
              <div className="flex items-center gap-2.5">
                {getTypeIcon(tx.type)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm text-meristem-grey-500 dark:text-dark-200">
                      {tx.description}
                    </p>
                    <p className="shrink-0 text-sm font-normal text-meristem-grey-500 dark:text-white">
                      {tx.currency} {tx.amount}
                    </p>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="text-xs font-normal text-meristem-grey-425 dark:text-white">
                      {tx.date}
                      <span className="ml-2 text-xs font-light text-meristem-grey-400 dark:text-dark-200">
                        {tx.time}
                      </span>
                    </p>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-light ${statusStyles.bg} ${statusStyles.text}`}
                    >
                      {tx.status}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
