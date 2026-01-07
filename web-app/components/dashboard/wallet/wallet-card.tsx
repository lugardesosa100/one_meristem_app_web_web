"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Eye, EyeOff, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { walletCardVariant, balanceReveal } from "../animation-variants";

export interface WalletCardProps {
  currency: "NGN" | "USD";
  balance: number;
  index: number;
  onAddFunds?: () => void;
  onWithdraw?: () => void;
}

const currencyConfig = {
  NGN: {
    flag: "🇳🇬",
    label: "Nigerian Naira",
    symbol: "₦",
    code: "NGN",
  },
  USD: {
    flag: "🇺🇸",
    label: "US Dollar",
    symbol: "$",
    code: "USD",
  },
};

export function WalletCard({
  currency,
  balance,
  index,
  onAddFunds,
  onWithdraw,
}: WalletCardProps) {
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);
  const config = currencyConfig[currency];

  const formatBalance = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const maskedBalance = "••••••••";

  return (
    <motion.div
      variants={walletCardVariant}
      initial="initial"
      animate="animate"
      whileHover="hover"
      custom={index}
      className="rounded-2xl border border-meristem-grey-150 bg-meristem-grey-350 p-5 dark:border-dark-300 dark:bg-dark-700 lg:p-6"
    >
      <div className="flex items-center gap-2">
        <span className="text-2xl">{config.flag}</span>
        <span className="text-sm text-meristem-grey-300 dark:text-meristem-grey-100">
          {config.code} - {config.label}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <AnimatePresence mode="wait">
          {isBalanceVisible ? (
            <motion.span
              key="visible"
              variants={balanceReveal}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="text-3xl font-semibold text-meristem-grey-400 dark:text-dark-100 lg:text-4xl"
            >
              {config.symbol} {formatBalance(balance)}
            </motion.span>
          ) : (
            <motion.span
              key="hidden"
              variants={balanceReveal}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="text-3xl font-semibold text-meristem-grey-400 dark:text-dark-100 lg:text-4xl"
            >
              {config.symbol} {maskedBalance}
            </motion.span>
          )}
        </AnimatePresence>
        <button
          onClick={() => setIsBalanceVisible(!isBalanceVisible)}
          className="text-meristem-grey-400 transition-colors hover:text-meristem-grey-600 dark:text-meristem-grey-300 dark:hover:text-white"
          aria-label={isBalanceVisible ? "Hide balance" : "Show balance"}
        >
          {isBalanceVisible ? (
            <Eye className="size-5" />
          ) : (
            <EyeOff className="size-5" />
          )}
        </button>
      </div>

      <div className="mt-5 flex gap-3">
        <Button
          onClick={onAddFunds}
          className="h-11 flex-1 gap-2 rounded-lg bg-(--subsidiary-primary) text-meristem-grey-350 text-sm  font-medium hover:bg-(--subsidiary-primary)/90 lg:flex-none lg:px-6"
        >
          <ArrowDownLeft className="size-4" />
          Add Funds
        </Button>
        <Button
          onClick={onWithdraw}
          variant="outline"
          className="h-11 flex-1 gap-2 rounded-lg border-meristem-grey-200 bg-transparent text-meristem-grey-300 text-sm font-medium hover:bg-meristem-grey-75 dark:border-dark-200 dark:text-dark-100 dark:hover:bg-dark-400 lg:flex-none lg:px-6"
        >
          <ArrowUpRight className="size-4" />
          Withdraw
        </Button>
      </div>
    </motion.div>
  );
}
