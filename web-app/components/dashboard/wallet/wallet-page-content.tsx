"use client";

import { useState } from "react";
import { motion } from "motion/react";
import Image from "next/image";
import { Eye, EyeOff, CirclePlus, MinusCircle, FileText, Minus, MinusIcon } from "lucide-react";
import { TransactionHistory } from "@/components/dashboard/wealth/transaction-history";
import { WealthActionButton } from "@/components/dashboard/wealth/wealth-action-button";
import { WalletStatementDialog } from "./wallet-statement-dialog";
import { FundWalletDialog } from "./fund-wallet-dialog";
import { formatNumber } from "@/lib/utils";

type WalletCurrency = "NGN" | "USD" | "GBP";

const CURRENCY_OPTIONS: {
  code: WalletCurrency;
  label: string;
  flag: string;
}[] = [
  { code: "NGN", label: "NGN", flag: "/svgs/nigeria-flag-icon.svg" },
  { code: "USD", label: "USD", flag: "/svgs/usa-flag-icon.svg" },
  { code: "GBP", label: "GBP", flag: "/svgs/britain-flag-icon.svg" },
];

const CURRENCY_SYMBOLS: Record<WalletCurrency, string> = {
  NGN: "₦",
  USD: "$",
  GBP: "£",
};

const walletTransactions = [
  {
    id: "1",
    date: "August 26, 2025",
    time: "3:24 AM",
    description: "Q3, 2025 Dividend Reinvestment",
    amount: "2,000.90",
    currency: "₦",
    status: "Failed" as const,
    type: "credit" as const,
  },
  {
    id: "2",
    date: "July 10, 2025",
    time: "3:24 AM",
    description: "Sold 8,020 units @ 1.44",
    amount: "15,900.45",
    currency: "₦",
    status: "Successful" as const,
    type: "debit" as const,
  },
  {
    id: "3",
    date: "July 1, 2025",
    time: "3:24 AM",
    description: "Bought 3,000 units @ 2.90",
    amount: "20,200.89",
    currency: "₦",
    status: "Successful" as const,
    type: "credit" as const,
  },
  {
    id: "4",
    date: "June 30, 2025",
    time: "3:24 AM",
    description: "Q2, 2025 Dividend Reinvestment",
    amount: "280,549.01",
    currency: "₦",
    status: "Failed" as const,
    type: "credit" as const,
  },
  {
    id: "5",
    date: "June 12, 2025",
    time: "3:24 AM",
    description: "Q2, 2025 Dividend Reinvestment",
    amount: "280,549.01",
    currency: "₦",
    status: "Pending" as const,
    type: "credit" as const,
  },
];

interface WalletData {
  ngn: number;
  usd: number;
  gbp?: number;
}

interface WalletPageContentProps {
  walletData?: WalletData;
}

export function WalletPageContent({
  walletData = { ngn: 200000983.24, usd: 3610, gbp: 0 },
}: WalletPageContentProps) {
  const [isStatementDialogOpen, setIsStatementDialogOpen] = useState(false);
  const [isFundWalletDialogOpen, setIsFundWalletDialogOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<WalletCurrency>("NGN");
  const [showBalance, setShowBalance] = useState(true);

  const getBalance = () => {
    switch (selectedCurrency) {
      case "NGN":
        return walletData.ngn;
      case "USD":
        return walletData.usd;
      case "GBP":
        return walletData.gbp ?? 0;
    }
  };

  const formattedBalance = formatNumber(getBalance());

  const handleFundWallet = () => {
    setIsFundWalletDialogOpen(true);
  };

  const handleWithdraw = () => {
    console.log("Withdraw clicked");
  };

  return (
    <div className="space-y-6">
      {/* Wallet Balance Card - Dark */}
      <motion.div
        className="relative overflow-hidden rounded-2xl bg-dark-800 p-5 lg:p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Background SVG */}
        <Image
          src="/svgs/wealth-background.svg"
          alt=""
          fill
          className="pointer-events-none object-cover dark:hidden"
          priority
        />
        <Image
          src="/svgs/wealth-background-dark-mode.svg"
          alt=""
          fill
          className="pointer-events-none hidden object-cover dark:block"
          priority
        />
        <div className="relative z-10">
        {/* Header: Label + Currency Tabs */}
        <div className="mb-5 flex items-center justify-between">
          <p className="text-xs font-normal text-meristem-grey-400">
            Wallet Balance
          </p>
          <div className="flex items-center gap-1 lg:gap-1.5">
            {CURRENCY_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                onClick={() => setSelectedCurrency(opt.code)}
                className={`flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-medium transition-all lg:gap-1 lg:px-2.5 lg:py-1 lg:text-xs ${
                  selectedCurrency === opt.code
                    ? "border border-dark-300 bg-dark-500 text-white"
                    : "border border-dark-500 bg-transparent text-meristem-grey-400 hover:bg-dark-600"
                }`}
              >
                <Image
                  src={opt.flag}
                  alt={opt.code}
                  width={14}
                  height={14}
                  className="h-3 w-3 rounded-full lg:h-3.5 lg:w-3.5"
                />
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Balance */}
        <div className="mb-6 flex items-center gap-2 lg:mb-8">
          <h2 className="text-2xl font-semibold tracking-tight text-white lg:text-4xl">
            <span className="mr-1">{CURRENCY_SYMBOLS[selectedCurrency]}</span>
            {showBalance ? formattedBalance : "••••••••••"}
          </h2>
          <button
            onClick={() => setShowBalance(!showBalance)}
            className="ml-1 rounded-full p-1 text-meristem-grey-400 transition-colors hover:bg-dark-600"
          >
            {showBalance ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Action Buttons - Desktop only (inside card) */}
        <div className="hidden lg:grid grid-cols-3 gap-3">
          <WealthActionButton
            icon={<CirclePlus className="h-5 w-5" />}
            label="Fund Wallet"
            onClick={handleFundWallet}
            variant="primary"
            color="#15803D"
            className="w-full text-white"
          />
          <WealthActionButton
            icon={<MinusCircle className="h-5 w-5" />}
            label="Withdraw"
            onClick={handleWithdraw}
            variant="primary"
            color="#15803D"
            className="w-full text-white"
          />
          <WealthActionButton
            icon={<FileText className="h-5 w-5" />}
            label="Wallet Statement"
            onClick={() => setIsStatementDialogOpen(true)}
            variant="primary"
            color="#15803D"
            className="w-full text-white"
          />
        </div>
        </div>
      </motion.div>

      {/* Action Buttons - Mobile only (outside card) */}
      <div className="flex flex-col gap-3 lg:hidden">
        <WealthActionButton
          icon={<CirclePlus className="h-5 w-5" />}
          label="Fund Wallet"
          onClick={handleFundWallet}
          variant="primary"
          color="#15803D"
          className="w-full text-white"
        />
        <div className="grid grid-cols-2 gap-3">
          <WealthActionButton
            icon={<MinusIcon className="h-5 w-5" />}
            label="Withdraw"
            onClick={handleWithdraw}
            variant="primary"
            color="#15803D"
            className="w-full text-white"
          />
          <WealthActionButton
            icon={<FileText className="h-5 w-5" />}
            label="Wallet Statement"
            onClick={() => setIsStatementDialogOpen(true)}
            variant="primary"
            color="#15803D"
            className="w-full text-white"
          />
        </div>
      </div>

      {/* Wallet History */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <TransactionHistory
          title="Wallet History"
          transactions={walletTransactions}
          viewAllHref="/mwml/wallet/transaction-history"
        />
      </motion.div>

      {/* Wallet Statement Dialog */}
      <WalletStatementDialog
        open={isStatementDialogOpen}
        onOpenChange={setIsStatementDialogOpen}
        walletBalances={walletData}
      />

      {/* Fund Wallet Dialog */}
      <FundWalletDialog
        open={isFundWalletDialogOpen}
        onOpenChange={setIsFundWalletDialogOpen}
        currency={selectedCurrency === "USD" ? "USD" : "NGN"}
        ngnBalance={walletData.ngn}
      />
    </div>
  );
}
