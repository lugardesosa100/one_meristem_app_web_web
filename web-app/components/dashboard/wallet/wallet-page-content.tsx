"use client";

import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { WalletCard } from "./wallet-card";
import { TransactionHistory, Transaction } from "./transaction-history";
import { walletContainerStagger } from "../animation-variants";
import { useSubsidiary } from "@/components/providers/subsidiary-provider";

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
  useSubsidiary();

  const handleAddFunds = (currency: "NGN" | "USD") => {
    console.log(`Add funds to ${currency} wallet`);
  };

  const handleWithdraw = (currency: "NGN" | "USD") => {
    console.log(`Withdraw from ${currency} wallet`);
  };

  const handleWalletStatement = () => {
    console.log("View wallet statement");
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
          <h1 className="text-xl font-semibold text-meristem-grey-900 dark:text-white lg:text-2xl">
            Wallets
          </h1>
          <Button
            onClick={handleWalletStatement}
            variant="outline"
            className="hidden h-11 w-fit rounded-full border-(--subsidiary-primary) px-8 text-(--subsidiary-primary) hover:bg-(--subsidiary-accent) dark:border-(--subsidiary-primary) dark:text-(--subsidiary-primary) dark:hover:bg-(--subsidiary-primary)/10 lg:flex"
          >
            Wallet Statement
          </Button>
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
          <Button
            onClick={handleWalletStatement}
            variant="outline"
            className="h-12 w-full rounded-full border-meristem-grey-200 bg-meristem-grey-75 text-(--subsidiary-primary) hover:bg-meristem-grey-150 dark:border-dark-300 dark:bg-dark-500 dark:text-(--subsidiary-primary) dark:hover:bg-dark-400 sm:w-auto sm:px-8"
          >
            Wallet Statement
          </Button>
        </motion.div>

        <TransactionHistory
          transactions={transactions}
          onSeeMore={handleSeeMore}
        />
      </motion.div>
    </div>
  );
}
