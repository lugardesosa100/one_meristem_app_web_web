"use client";

import { useState, useMemo } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";
import { PageBreadcrumb } from "@/components/dashboard/stock/page-breadcrumb";
import {
  contentFadeIn,
  staggerChildren,
  transactionRowVariant,
} from "@/components/dashboard/animation-variants";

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

const allTransactions: Transaction[] = [
  {
    id: "1",
    date: "August 26, 2025",
    time: "3:24 AM",
    description: "Q3, 2025 Dividend Reinvestment",
    amount: "2,000.90",
    currency: "₦",
    status: "Failed",
    type: "credit",
  },
  {
    id: "2",
    date: "July 10, 2025",
    time: "3:24 AM",
    description: "Sold 8,020 units @ 1.44",
    amount: "15,900.45",
    currency: "₦",
    status: "Successful",
    type: "debit",
  },
  {
    id: "3",
    date: "July 1, 2025",
    time: "3:24 AM",
    description: "Bought 3,000 units @ 2.90",
    amount: "20,200.89",
    currency: "₦",
    status: "Successful",
    type: "credit",
  },
  {
    id: "4",
    date: "June 30, 2025",
    time: "3:24 AM",
    description: "Q2, 2025 Dividend Reinvestment",
    amount: "280,549.01",
    currency: "₦",
    status: "Failed",
    type: "credit",
  },
  {
    id: "5",
    date: "June 12, 2025",
    time: "3:24 AM",
    description: "Q2, 2025 Dividend Reinvestment",
    amount: "280,549.01",
    currency: "₦",
    status: "Pending",
    type: "credit",
  },
  {
    id: "6",
    date: "July 1, 2025",
    time: "3:24 AM",
    description: "Bought 3,000 units @ 2.90",
    amount: "20,200.89",
    currency: "₦",
    status: "Successful",
    type: "credit",
  },
  {
    id: "7",
    date: "June 12, 2025",
    time: "3:24 AM",
    description: "Q2, 2025 Dividend Reinvestment",
    amount: "280,549.01",
    currency: "₦",
    status: "Pending",
    type: "credit",
  },
  {
    id: "8",
    date: "July 1, 2025",
    time: "3:24 AM",
    description: "Bought 3,000 units @ 2.90",
    amount: "20,200.89",
    currency: "₦",
    status: "Successful",
    type: "credit",
  },
  {
    id: "9",
    date: "July 1, 2025",
    time: "3:24 AM",
    description: "Bought 3,000 units @ 2.90",
    amount: "20,200.89",
    currency: "₦",
    status: "Successful",
    type: "credit",
  },
  {
    id: "10",
    date: "July 10, 2025",
    time: "3:24 AM",
    description: "Sold 8,020 units @ 1.44",
    amount: "15,900.45",
    currency: "₦",
    status: "Successful",
    type: "debit",
  },
];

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

const PAGE_SIZE = 10;

export function WalletTransactionHistoryContent() {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(allTransactions.length / PAGE_SIZE);

  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return allTransactions.slice(start, start + PAGE_SIZE);
  }, [currentPage]);

  const getVisiblePages = () => {
    const pages: (number | "ellipsis")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1, 2, 3);
      if (currentPage > 4) pages.push("ellipsis");
      if (currentPage > 3 && currentPage < totalPages - 2) {
        pages.push(currentPage);
      }
      if (currentPage < totalPages - 3) pages.push("ellipsis");
      pages.push(totalPages - 2, totalPages - 1, totalPages);
    }
    return [...new Set(pages)];
  };

  const showingStart = (currentPage - 1) * PAGE_SIZE + 1;
  const showingEnd = Math.min(currentPage * PAGE_SIZE, allTransactions.length);

  return (
    <motion.div
      className="w-full space-y-4 sm:space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBreadcrumb
          homeHref="/mwml"
          items={[{ label: "Transaction History" }]}
        />
      </motion.div>

      {/* Desktop Table */}
      <motion.div
        variants={contentFadeIn}
        className="hidden overflow-hidden rounded-xl border border-meristem-grey-150 dark:border-dark-300 lg:block"
      >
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
            {paginatedTransactions.map((tx, index) => {
              const statusStyles = getStatusStyles(tx.status);
              return (
                <motion.tr
                  key={tx.id}
                  className="border-b border-meristem-grey-150 last:border-b-0 dark:border-dark-300"
                  variants={transactionRowVariant}
                  initial="initial"
                  animate="animate"
                  custom={index}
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
      </motion.div>

      {/* Mobile Cards */}
      <motion.div variants={contentFadeIn} className="space-y-3 lg:hidden">
        {paginatedTransactions.map((tx, index) => {
          const statusStyles = getStatusStyles(tx.status);
          return (
            <motion.div
              key={tx.id}
              className="rounded-xl border border-meristem-grey-150 p-4 dark:border-dark-300"
              variants={transactionRowVariant}
              initial="initial"
              animate="animate"
              custom={index}
            >
              <div className="flex items-center gap-2.5">
                {getTypeIcon(tx.type)}
                <div className="min-w-0 flex-1">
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
      </motion.div>

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div variants={contentFadeIn} className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <p className="text-sm text-meristem-grey-400 dark:text-dark-200">
            Showing{" "}
            <span className="font-medium text-meristem-grey-600 dark:text-white">
              {showingStart}
            </span>{" "}
            to{" "}
            <span className="font-medium text-meristem-grey-600 dark:text-white">
              {showingEnd}
            </span>{" "}
            of{" "}
            <span className="font-medium text-meristem-grey-600 dark:text-white">
              {allTransactions.length}
            </span>
          </p>
          <Pagination>
            <PaginationContent className="flex-wrap justify-center gap-1">
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage > 1) setCurrentPage(currentPage - 1);
                  }}
                  className={cn(
                    "rounded-lg border border-meristem-grey-150 bg-white text-meristem-grey-500 hover:bg-meristem-grey-75 hover:text-meristem-grey-700 dark:border-dark-400 dark:bg-dark-650 dark:text-dark-200 dark:hover:bg-dark-550",
                    currentPage === 1 && "pointer-events-none opacity-50"
                  )}
                />
              </PaginationItem>

              {getVisiblePages().map((page, idx) =>
                page === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${idx}`}>
                    <PaginationEllipsis className="text-meristem-grey-400 dark:text-dark-200" />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={page}>
                    <PaginationLink
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        setCurrentPage(page);
                      }}
                      isActive={currentPage === page}
                      className={cn(
                        "size-9 rounded-lg border text-sm font-medium",
                        currentPage === page
                          ? "border-[var(--subsidiary-primary)] bg-[var(--subsidiary-primary)] text-white"
                          : "border-transparent bg-transparent text-meristem-grey-500 hover:bg-meristem-grey-75 dark:text-dark-200 dark:hover:bg-dark-550"
                      )}
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
                  }}
                  className={cn(
                    "rounded-lg border border-meristem-grey-150 bg-white text-meristem-grey-500 hover:bg-meristem-grey-75 hover:text-meristem-grey-700 dark:border-dark-400 dark:bg-dark-650 dark:text-dark-200 dark:hover:bg-dark-550",
                    currentPage === totalPages && "pointer-events-none opacity-50"
                  )}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </motion.div>
      )}
    </motion.div>
  );
}
