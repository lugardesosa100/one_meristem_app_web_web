"use client";

import { motion } from "motion/react";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { transactionRowVariant } from "../animation-variants";
import { format } from "date-fns";

export type TransactionStatus = "successful" | "failed" | "pending";
export type TransactionType = "funding" | "withdrawal";

export interface Transaction {
  id: string;
  date: Date;
  description: string;
  amount: number;
  currency: "NGN" | "USD";
  status: TransactionStatus;
  type: TransactionType;
}

interface TransactionHistoryProps {
  transactions: Transaction[];
  onSeeMore?: () => void;
}

const statusConfig: Record<
  TransactionStatus,
  { label: string; className: string }
> = {
  successful: {
    label: "Successful",
    className:
      "bg-(--subsidiary-50) text-(--subsidiary-primary) dark:bg-(--subsidiary-primary)/20 dark:text-(--subsidiary-200)",
  },
  failed: {
    label: "Failed",
    className: "bg-error-50 text-error dark:bg-error/20 dark:text-error-200",
  },
  pending: {
    label: "Pending",
    className:
      "bg-warning-50 text-warning dark:bg-warning/20 dark:text-warning-200",
  },
};

const currencySymbols: Record<string, string> = {
  NGN: "₦",
  USD: "$",
};

function StatusBadge({ status }: { status: TransactionStatus }) {
  const config = statusConfig[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}

export function TransactionHistoryDesktop({
  transactions,
  onSeeMore,
}: TransactionHistoryProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="hidden lg:block"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-meristem-grey-900 dark:text-white">
          Transaction History
        </h2>
        {onSeeMore && (
          <button
            onClick={onSeeMore}
            className="text-sm font-medium text-meristem-grey-500 transition-colors hover:text-meristem-grey-700 dark:text-meristem-grey-400 dark:hover:text-white"
          >
            See More
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-meristem-grey-150 bg-white dark:border-dark-300 dark:bg-dark-500">
        <Table>
          <TableHeader>
            <TableRow className="border-meristem-grey-150 bg-meristem-grey-75 hover:bg-meristem-grey-75 dark:border-dark-300 dark:bg-dark-450 dark:hover:bg-dark-450">
              <TableHead className="px-6 py-4 text-meristem-grey-600 dark:text-meristem-grey-300">
                Date
              </TableHead>
              <TableHead className="px-6 py-4 text-meristem-grey-600 dark:text-meristem-grey-300">
                Description
              </TableHead>
              <TableHead className="px-6 py-4 text-center text-meristem-grey-600 dark:text-meristem-grey-300">
                Amount
              </TableHead>
              <TableHead className="px-6 py-4 text-center text-meristem-grey-600 dark:text-meristem-grey-300">
                Status
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((transaction, index) => (
              <motion.tr
                key={transaction.id}
                variants={transactionRowVariant}
                initial="initial"
                animate="animate"
                custom={index}
                className="border-meristem-grey-150 transition-colors hover:bg-(--subsidiary-50) dark:border-dark-300 dark:hover:bg-(--subsidiary-primary)/10"
              >
                <TableCell className="px-6 py-5">
                  <div className="flex flex-col">
                    <span className="font-medium text-meristem-grey-900 dark:text-white">
                      {format(transaction.date, "MMM d, yyyy")}
                    </span>
                    <span className="text-xs text-meristem-grey-400 dark:text-meristem-grey-500">
                      {format(transaction.date, "h:mm a")}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="px-6 py-5 text-meristem-grey-700 dark:text-meristem-grey-200">
                  {transaction.description}
                </TableCell>
                <TableCell
                  className={`px-6 py-5 text-center font-medium ${
                    transaction.type === "funding"
                      ? "text-(--subsidiary-primary)"
                      : "text-error dark:text-dark-error-100"
                  }`}
                >
                  {transaction.type === "funding" ? "+" : "-"}
                  {currencySymbols[transaction.currency]}
                  {new Intl.NumberFormat("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }).format(transaction.amount)}
                </TableCell>
                <TableCell className="px-6 py-5 text-center">
                  <StatusBadge status={transaction.status} />
                </TableCell>
              </motion.tr>
            ))}
          </TableBody>
        </Table>
      </div>
    </motion.div>
  );
}

export function TransactionHistoryMobile({
  transactions,
  onSeeMore,
}: TransactionHistoryProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="lg:hidden"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-meristem-grey-900 dark:text-white">
          Transaction History
        </h2>
        {onSeeMore && (
          <button
            onClick={onSeeMore}
            className="text-sm font-medium text-meristem-grey-500 transition-colors hover:text-meristem-grey-700 dark:text-meristem-grey-400 dark:hover:text-white"
          >
            See more
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-meristem-grey-150 bg-white dark:border-dark-300 dark:bg-dark-500">
        {transactions.map((transaction, index) => (
          <motion.div
            key={transaction.id}
            variants={transactionRowVariant}
            initial="initial"
            animate="animate"
            custom={index}
            className={`flex items-center justify-between px-4 py-4 ${
              index !== transactions.length - 1
                ? "border-b border-meristem-grey-150 dark:border-dark-300"
                : ""
            }`}
          >
            <div className="flex flex-col gap-1">
              <span className="font-medium text-meristem-grey-900 dark:text-white">
                {transaction.description}
              </span>
              <span className="text-xs text-meristem-grey-400 dark:text-meristem-grey-500">
                {format(transaction.date, "MMM d, yyyy")} |{" "}
                {format(transaction.date, "h:mm a")}
              </span>
            </div>
            <div className="flex flex-col items-end gap-2">
              <StatusBadge status={transaction.status} />
              <div className="flex items-center gap-1">
                <span
                  className={`font-medium ${
                    transaction.type === "funding"
                      ? "text-(--subsidiary-primary)"
                      : "text-error dark:text-dark-error-100"
                  }`}
                >
                  {transaction.type === "funding" ? "+" : "-"}
                  {currencySymbols[transaction.currency]}
                  {new Intl.NumberFormat("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }).format(transaction.amount)}
                </span>
                {transaction.type === "funding" ? (
                  <ArrowDownLeft className="size-4 text-(--subsidiary-primary)" />
                ) : (
                  <ArrowUpRight className="size-4 text-error" />
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

export function TransactionHistory(props: TransactionHistoryProps) {
  return (
    <>
      <TransactionHistoryDesktop {...props} />
      <TransactionHistoryMobile {...props} />
    </>
  );
}
