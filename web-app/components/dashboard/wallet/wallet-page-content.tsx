"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { WalletCard } from "./wallet-card";
import { TransactionHistory, Transaction } from "./transaction-history";
import { WalletStatementDialog } from "./wallet-statement-dialog";
import { walletContainerStagger } from "../animation-variants";

const mockTransactions: Transaction[] = [
  {
    id: "1",
    date: new Date("2025-04-22T03:24:00"),
    description: "Wallet Withdrawal",
    amount: 2500.24,
    currency: "NGN",
    status: "successful",
    type: "withdrawal",
  },
  {
    id: "2",
    date: new Date("2025-04-15T03:24:00"),
    description: "Wallet Withdrawal",
    amount: 320903.23,
    currency: "NGN",
    status: "failed",
    type: "withdrawal",
  },
  {
    id: "3",
    date: new Date("2025-04-10T03:24:00"),
    description: "Wallet Funding",
    amount: 2500.24,
    currency: "NGN",
    status: "pending",
    type: "funding",
  },
  {
    id: "4",
    date: new Date("2025-04-02T03:24:00"),
    description: "Wallet Withdrawal",
    amount: 10030442.4,
    currency: "NGN",
    status: "successful",
    type: "withdrawal",
  },
  {
    id: "5",
    date: new Date("2025-03-25T03:24:00"),
    description: "Wallet Withdrawal",
    amount: 112500.24,
    currency: "NGN",
    status: "failed",
    type: "withdrawal",
  },
];

interface WalletData {
  ngn: number;
  usd: number;
}

interface WalletPageContentProps {
  walletData?: WalletData;
  transactions?: Transaction[];
}

export function WalletPageContent({
  walletData = { ngn: 98300.04, usd: 3610 },
  transactions = mockTransactions,
}: WalletPageContentProps) {
  const [isStatementDialogOpen, setIsStatementDialogOpen] = useState(false);

  const handleAddFunds = (currency: "NGN" | "USD") => {
    console.log(`Add funds to ${currency} wallet`);
  };

  const handleWithdraw = (currency: "NGN" | "USD") => {
    console.log(`Withdraw from ${currency} wallet`);
  };

  const handleSeeMore = () => {
    console.log("See more transactions");
  };

  return (
    <div className="min-h-full rounded-2xl bg-white p-4 dark:bg-dark-800 lg:p-8">
      <motion.div
        variants={walletContainerStagger}
        initial="initial"
        animate="animate"
        className="max-w-[672px] space-y-6 min-[1440px]:max-w-[900px] lg:space-y-8"
      >
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
        >
          <h1 className="text-xl font-medium text-meristem-grey-500 dark:text-dark-100">
            Wallets
          </h1>
          <button
            onClick={() => setIsStatementDialogOpen(true)}
            className="hidden h-11 w-[220px] items-center justify-center rounded-lg bg-(--subsidiary-accent) text-sm font-medium text-meristem-grey-400 transition-colors hover:opacity-90 dark:bg-dark-550 dark:text-dark-green-100 lg:flex"
          >
            Wallet Statement
          </button>
        </motion.div>

        <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
          <WalletCard
            currency="NGN"
            balance={walletData.ngn}
            index={0}
            onAddFunds={() => handleAddFunds("NGN")}
            onWithdraw={() => handleWithdraw("NGN")}
          />
          <WalletCard
            currency="USD"
            balance={walletData.usd}
            index={1}
            onAddFunds={() => handleAddFunds("USD")}
            onWithdraw={() => handleWithdraw("USD")}
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="lg:hidden"
        >
          <button
            onClick={() => setIsStatementDialogOpen(true)}
            className="flex h-12 w-full items-center justify-center rounded-lg bg-(--subsidiary-accent) text-sm font-medium text-meristem-grey-400 transition-colors hover:opacity-90 dark:bg-dark-550 dark:text-dark-green-100 sm:w-[220px]"
          >
            Wallet Statement
          </button>
        </motion.div>

        <TransactionHistory
          transactions={transactions}
          onSeeMore={handleSeeMore}
        />
      </motion.div>

      <WalletStatementDialog
        open={isStatementDialogOpen}
        onOpenChange={setIsStatementDialogOpen}
        walletBalances={walletData}
      />
    </div>
  );
}
