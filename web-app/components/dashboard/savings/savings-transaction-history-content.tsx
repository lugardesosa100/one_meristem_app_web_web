"use client";

import { useState, useMemo } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, ArrowDownLeft, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";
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
import { useAllSavingsTransactions } from "@/hooks/use-wealth";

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

function formatTransactionAmount(amount: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));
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

const PAGE_SIZE = 10;

export function SavingsTransactionHistoryContent() {
  const { data: allTransactionsData } = useAllSavingsTransactions();
  const [currentPage, setCurrentPage] = useState(1);

  const allTransactions = useMemo((): Transaction[] => {
    return (allTransactionsData?.data ?? []).map((tx) => ({
      id: String(tx.id),
      date: tx.description,
      time: "",
      description: tx.description,
      amount: formatTransactionAmount(tx.amount),
      currency: "₦",
      status: (tx.transactionType?.toLowerCase().includes("failed")
        ? "Failed"
        : tx.transactionType?.toLowerCase().includes("pending")
          ? "Pending"
          : "Successful") as TransactionStatus,
      type: (tx.amount >= 0 ? "credit" : "debit") as TransactionType,
    }));
  }, [allTransactionsData]);

  const totalPages = Math.ceil(allTransactions.length / PAGE_SIZE);

  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return allTransactions.slice(start, start + PAGE_SIZE);
  }, [currentPage, allTransactions]);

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
          items={[
            { label: "Savings", href: "/mwml/savings" },
            { label: "Transaction History" },
          ]}
        />
      </motion.div>

      {allTransactions.length === 0 ? (
        <motion.div
          variants={contentFadeIn}
          className="flex flex-col items-center justify-center rounded-xl border border-meristem-grey-150 py-16 dark:border-dark-300"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-meristem-grey-75 dark:bg-dark-600">
            <Inbox className="h-6 w-6 text-meristem-grey-400 dark:text-dark-200" />
          </div>
          <p className="mt-4 text-sm font-medium text-meristem-grey-500 dark:text-dark-200">
            No transactions yet
          </p>
          <p className="mt-1 text-xs text-meristem-grey-400 dark:text-dark-300">
            Your savings transaction history will appear here
          </p>
        </motion.div>
      ) : (
        <>
          {/* Desktop Table */}
          <motion.div
            variants={contentFadeIn}
            className="hidden overflow-hidden rounded-xl border border-meristem-grey-150 dark:border-dark-300 lg:block"
          >
            <table className="w-full">
              <thead>
                <tr className="border-b border-meristem-grey-150 bg-neutral dark:border-dark-300 dark:bg-dark-700">
                  <th className="w-10 px-5 py-3.5"></th>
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
                      <td className="w-10 px-5 py-4">
                        {getTypeIcon(tx.type)}
                      </td>
                      <td className="px-5 py-4">
                        <div>
                          <p className="text-sm font-light text-meristem-grey-600 dark:text-white">
                            {tx.date}
                          </p>
                          {tx.time && (
                            <p className="text-xs font-light text-meristem-grey-400 dark:text-dark-200">
                              {tx.time}
                            </p>
                          )}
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
                          {tx.time && (
                            <span className="ml-2 text-xs font-light text-meristem-grey-400 dark:text-dark-200">
                              {tx.time}
                            </span>
                          )}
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
        </>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div
          variants={contentFadeIn}
          className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between"
        >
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
                    currentPage === 1 && "pointer-events-none opacity-50",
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
                          : "border-transparent bg-transparent text-meristem-grey-500 hover:bg-meristem-grey-75 dark:text-dark-200 dark:hover:bg-dark-550",
                      )}
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                ),
              )}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage < totalPages)
                      setCurrentPage(currentPage + 1);
                  }}
                  className={cn(
                    "rounded-lg border border-meristem-grey-150 bg-white text-meristem-grey-500 hover:bg-meristem-grey-75 hover:text-meristem-grey-700 dark:border-dark-400 dark:bg-dark-650 dark:text-dark-200 dark:hover:bg-dark-550",
                    currentPage === totalPages &&
                      "pointer-events-none opacity-50",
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
