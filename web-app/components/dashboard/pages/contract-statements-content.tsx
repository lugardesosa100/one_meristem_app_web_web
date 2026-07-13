"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { Calendar, FileDown } from "lucide-react";
import { PageBreadcrumb } from "@/components/dashboard/stock/page-breadcrumb";
import { TabRow } from "@/components/dashboard/stock/tab-row";
import {
  generatePurchaseContracts,
  generateSellContracts,
  generateCashTransactions,
  type ContractRecord,
  type CashTransaction,
} from "@/data/contract-statements-mock-data";
import { cn } from "@/lib/utils";
import {
  contentFadeIn,
  staggerChildren,
} from "@/components/dashboard/animation-variants";

const STATEMENT_TABS = [
  { id: "purchase", label: "Purchase Contract" },
  { id: "sell", label: "Sell Contract" },
  { id: "cash", label: "Cash Contract" },
] as const;
type StatementTab = (typeof STATEMENT_TABS)[number]["id"];

function toDateInputValue(ddmmyyyy: string): string {
  const [dd, mm, yyyy] = ddmmyyyy.split("-");
  return `${yyyy}-${mm}-${dd}`;
}

function parseDDMMYYYY(value: string): number {
  const [dd, mm, yyyy] = value.split("-").map(Number);
  return new Date(yyyy, mm - 1, dd).getTime();
}

const formatCurrency = (value: number) =>
  `₦${value.toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

export function ContractStatementsContent() {
  const [activeTab, setActiveTab] = useState<StatementTab>("purchase");
  const [fromDate, setFromDate] = useState(toDateInputValue("01-01-2026"));
  const [toDate, setToDate] = useState(toDateInputValue("31-12-2026"));
  const [appliedRange, setAppliedRange] = useState({ from: fromDate, to: toDate });

  const purchaseContracts = useMemo(() => generatePurchaseContracts(), []);
  const sellContracts = useMemo(() => generateSellContracts(), []);
  const cashTransactions = useMemo(() => generateCashTransactions(), []);

  const fromMs = useMemo(() => new Date(appliedRange.from).getTime(), [appliedRange.from]);
  const toMs = useMemo(() => new Date(appliedRange.to).getTime(), [appliedRange.to]);

  const filteredPurchase = useMemo(
    () =>
      purchaseContracts.filter((c) => {
        const ms = parseDDMMYYYY(c.date);
        return ms >= fromMs && ms <= toMs;
      }),
    [purchaseContracts, fromMs, toMs]
  );
  const filteredSell = useMemo(
    () =>
      sellContracts.filter((c) => {
        const ms = parseDDMMYYYY(c.date);
        return ms >= fromMs && ms <= toMs;
      }),
    [sellContracts, fromMs, toMs]
  );
  const filteredCash = useMemo(
    () =>
      cashTransactions.filter((c) => {
        const ms = parseDDMMYYYY(c.date);
        return ms >= fromMs && ms <= toMs;
      }),
    [cashTransactions, fromMs, toMs]
  );

  const handleApply = () => setAppliedRange({ from: fromDate, to: toDate });

  return (
    <motion.div
      className="w-full space-y-4 sm:space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn}>
        <PageBreadcrumb items={[{ label: "Contract Statements" }]} />
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <h1 className="text-lg font-semibold text-meristem-grey-700 dark:text-white">
          Contract Statements
        </h1>
      </motion.div>

      <motion.div variants={contentFadeIn}>
        <TabRow tabs={STATEMENT_TABS} active={activeTab} onChange={setActiveTab} />
      </motion.div>

      <motion.div
        variants={contentFadeIn}
        className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4"
      >
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-end">
          <DateField label="From" value={fromDate} onChange={setFromDate} />
          <DateField label="To" value={toDate} onChange={setToDate} />
        </div>

        {activeTab === "cash" ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleApply}
              className="flex h-10 items-center gap-2 rounded-lg border border-meristem-grey-150 px-4 text-sm font-medium text-meristem-grey-600 transition-colors hover:bg-meristem-grey-75 dark:border-dark-500 dark:text-dark-100 dark:hover:bg-dark-600"
            >
              <FileDown className="size-4" />
              Export to Excel
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="flex h-10 items-center gap-2 rounded-lg bg-meristem-grey-700 px-4 text-sm font-medium text-white transition-colors hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
            >
              <FileDown className="size-4" />
              Download PDF
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleApply}
            className="h-10 shrink-0 rounded-lg bg-meristem-grey-700 px-6 text-sm font-medium text-white transition-colors hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
          >
            Apply
          </button>
        )}
      </motion.div>

      {activeTab === "purchase" && (
        <ContractTable variants={contentFadeIn} contracts={filteredPurchase} />
      )}
      {activeTab === "sell" && (
        <ContractTable variants={contentFadeIn} contracts={filteredSell} />
      )}
      {activeTab === "cash" && (
        <CashTransactionTable variants={contentFadeIn} transactions={filteredCash} />
      )}
    </motion.div>
  );
}

function DateField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex-1">
      <p className="mb-1 text-xs text-meristem-grey-400 dark:text-dark-200">{label}</p>
      <div className="relative">
        <input
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-full rounded-lg border border-meristem-grey-150 bg-white px-3 pr-9 text-sm text-meristem-grey-700 outline-none focus:border-[var(--subsidiary-primary)] dark:border-dark-500 dark:bg-dark-700 dark:text-white"
        />
        <Calendar className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-meristem-grey-300 dark:text-dark-200" />
      </div>
    </div>
  );
}

function ContractTable({
  contracts,
  variants,
}: {
  contracts: ContractRecord[];
  variants: typeof contentFadeIn;
}) {
  return (
    <motion.div variants={variants} className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-separate border-spacing-0">
        <thead>
          <tr className="bg-neutral-350 text-left text-xs text-meristem-grey-500 dark:border-dark-500 dark:text-dark-200">
            <th className="rounded-tl-lg py-3 pl-4 pr-3 font-normal">S/N</th>
            <th className="py-3 px-4 font-normal">Symbol</th>
            <th className="py-3 px-4 font-normal">Quantity</th>
            <th className="py-3 px-4 font-normal">Price</th>
            <th className="py-3 px-4 font-normal">Date</th>
            <th className="rounded-tr-lg py-3 pl-4 pr-4 font-normal">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-meristem-grey-150 text-sm dark:divide-dark-500">
          {contracts.map((contract, index) => (
            <tr key={contract.id}>
              <td className="py-3 pl-4 pr-3 text-meristem-grey-500 dark:text-dark-100">{index + 1}</td>
              <td className="px-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-dark-600">
                    <Image
                      src={contract.logo}
                      alt={contract.symbol}
                      width={36}
                      height={36}
                      className="size-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-meristem-grey-700 dark:text-white">
                      {contract.symbol}
                    </p>
                    <p className="truncate text-xs text-meristem-grey-400 dark:text-dark-200">
                      {contract.stockName}
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-4 font-medium text-meristem-grey-700 dark:text-white">
                {contract.quantity.toLocaleString()}
              </td>
              <td className="px-4 font-medium text-meristem-grey-700 dark:text-white">
                {formatCurrency(contract.price)}
              </td>
              <td className="px-4 text-meristem-grey-500 dark:text-dark-100">{contract.date}</td>
              <td className="py-3 pl-4 pr-4">
                <button
                  type="button"
                  className="rounded-lg border border-meristem-grey-150 px-4 py-2 text-xs font-medium text-meristem-grey-600 transition-colors hover:bg-meristem-grey-75 dark:border-dark-500 dark:text-dark-100 dark:hover:bg-dark-600"
                >
                  Download Contract Note
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {contracts.length === 0 && (
        <p className="py-12 text-center text-sm text-meristem-grey-400 dark:text-dark-200">
          No contracts in this date range.
        </p>
      )}
    </motion.div>
  );
}

function CashTransactionTable({
  transactions,
  variants,
}: {
  transactions: CashTransaction[];
  variants: typeof contentFadeIn;
}) {
  return (
    <motion.div variants={variants} className="overflow-x-auto">
      <table className="w-full min-w-[900px] border-separate border-spacing-0">
        <thead>
          <tr className="bg-neutral-350 text-left text-xs text-meristem-grey-500 dark:border-dark-500 dark:text-dark-200">
            <th className="rounded-tl-lg py-3 pl-4 pr-3 font-normal">Type</th>
            <th className="py-3 px-4 font-normal">Narration</th>
            <th className="py-3 px-4 font-normal">Debit</th>
            <th className="py-3 px-4 font-normal">Credit</th>
            <th className="py-3 px-4 font-normal">Balance</th>
            <th className="py-3 px-4 font-normal">Date</th>
            <th className="py-3 px-4 font-normal">Transaction Date</th>
            <th className="rounded-tr-lg py-3 pl-4 pr-4 font-normal">Value Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-meristem-grey-150 text-sm dark:divide-dark-500">
          {transactions.map((tx) => (
            <tr key={tx.id}>
              <td className="py-3 pl-4 pr-3 font-medium text-meristem-grey-700 dark:text-white">{tx.type}</td>
              <td className="max-w-[280px] truncate px-4 text-meristem-grey-500 dark:text-dark-100">
                {tx.narration}
              </td>
              <td
                className={cn(
                  "px-4 font-medium",
                  tx.debit ? "text-error" : "text-meristem-grey-300 dark:text-dark-300"
                )}
              >
                {tx.debit ? formatCurrency(tx.debit) : "-"}
              </td>
              <td
                className={cn(
                  "px-4 font-medium",
                  tx.credit ? "text-msbl-green-750 dark:text-msbl-green" : "text-meristem-grey-300 dark:text-dark-300"
                )}
              >
                {tx.credit ? formatCurrency(tx.credit) : "-"}
              </td>
              <td className="px-4 font-medium text-meristem-grey-700 dark:text-white">
                {formatCurrency(tx.balance)}
              </td>
              <td className="px-4 text-meristem-grey-500 dark:text-dark-100">{tx.date}</td>
              <td className="px-4 text-meristem-grey-500 dark:text-dark-100">{tx.transactionDate}</td>
              <td className="px-4 pr-4 text-meristem-grey-500 dark:text-dark-100">{tx.valueDate}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {transactions.length === 0 && (
        <p className="py-12 text-center text-sm text-meristem-grey-400 dark:text-dark-200">
          No transactions in this date range.
        </p>
      )}
    </motion.div>
  );
}
