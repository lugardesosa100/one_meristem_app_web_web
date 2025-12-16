"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowDownUp, AlertCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ReviewOrderDialog } from "./review-order-dialog";

const MOCK_WALLET_BALANCE = 4578980.9;

interface BuySharesPanelProps {
  isOpen: boolean;
  onClose: () => void;
  symbol: string;
  stockName: string;
  sharePrice: number;
  minShares: number;
  processingFee: number;
  logo: string;
}

export function BuySharesPanel({
  isOpen,
  onClose,
  symbol,
  stockName,
  sharePrice,
  minShares,
  processingFee,
  logo,
}: BuySharesPanelProps) {
  const [inputMode, setInputMode] = useState<"amount" | "shares">("amount");
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const minAmount = minShares * sharePrice;

  const numericValue = useMemo(() => {
    if (inputValue === "" || inputValue === undefined) return 0;
    const num = parseFloat(inputValue);
    return isNaN(num) ? 0 : num;
  }, [inputValue]);

  const displayAmount = useMemo(() => {
    if (inputMode === "amount") {
      return numericValue;
    }
    return numericValue * sharePrice;
  }, [inputMode, numericValue, sharePrice]);

  const displayShares = useMemo(() => {
    if (inputMode === "shares") {
      return numericValue;
    }
    return numericValue / sharePrice;
  }, [inputMode, numericValue, sharePrice]);

  const validationError = useMemo(() => {
    if (inputValue === "" || numericValue === 0) return null;

    if (inputMode === "amount") {
      if (numericValue < minAmount) {
        return `Minimum investment is ₦${minAmount.toLocaleString()}`;
      }
      if (numericValue > MOCK_WALLET_BALANCE) {
        return `Amount exceeds wallet balance of ₦${MOCK_WALLET_BALANCE.toLocaleString()}`;
      }
    } else {
      if (numericValue < minShares) {
        return `A minimum of ${minShares} shares is required`;
      }
      const totalAmount = numericValue * sharePrice;
      if (totalAmount > MOCK_WALLET_BALANCE) {
        return `Amount exceeds wallet balance of ₦${MOCK_WALLET_BALANCE.toLocaleString()}`;
      }
    }
    return null;
  }, [inputMode, numericValue, minAmount, minShares, sharePrice, inputValue]);

  const isFormValid = useMemo(() => {
    if (inputValue === "" || numericValue === 0) return false;
    return validationError === null;
  }, [inputValue, numericValue, validationError]);

  const toggleInputMode = () => {
    setInputMode((prev) => {
      const newMode = prev === "amount" ? "shares" : "amount";
      if (numericValue > 0) {
        if (newMode === "shares") {
          setInputValue(String(numericValue / sharePrice));
        } else {
          setInputValue(String(numericValue * sharePrice));
        }
      }
      return newMode;
    });
  };

  const handleReviewOrder = () => {
    setShowReviewDialog(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setInputValue(value);
    }
  };

  const handleInputFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    if (e.target.value === "0" || e.target.value === "0.00") {
      setInputValue("");
    }
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString("en-NG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="rounded-2xl border border-meristem-grey-150 bg-white p-5 shadow-[0px_6px_12px_0px_#0000000A] sm:p-6 dark:border-dark-500 dark:bg-dark-700"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-meristem-grey-700 dark:text-dark-100">
                Buy Shares
              </h2>
              <button
                onClick={onClose}
                className="rounded-full p-1 text-meristem-grey-400 transition-colors hover:bg-meristem-grey-100 hover:text-meristem-grey-600 dark:text-dark-200 dark:hover:bg-dark-500 dark:hover:text-white"
              >
                <X className="size-5" />
              </button>
            </div>

            <p className="mt-2 text-sm text-meristem-grey-400 dark:text-dark-200">
              {symbol} = {formatCurrency(sharePrice)}/ share
            </p>

            <form className="mt-6 space-y-4">
              <div>
                <label className="text-xs font-medium text-meristem-grey-500 dark:text-dark-100">
                  {inputMode === "amount"
                    ? "Investment Amount"
                    : "Number of Shares"}
                </label>
                <div className="mt-2 flex items-center gap-3">
                  <div className="relative flex-1">
                    <span className="absolute top-1/2 left-4 -translate-y-1/2 text-sm font-medium text-meristem-grey-400 dark:text-dark-200">
                      {inputMode === "amount" ? "₦" : ""}
                    </span>
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={inputValue}
                      onChange={handleInputChange}
                      onFocus={handleInputFocus}
                      className={cn(
                        "h-12 rounded-xl border border-meristem-grey-150 bg-white text-base font-semibold text-meristem-grey-700 dark:border-dark-400 dark:bg-dark-650 dark:text-white",
                        inputMode === "amount" ? "pl-8" : "pl-4",
                        validationError && "border-error dark:border-error"
                      )}
                      placeholder={inputMode === "amount" ? "0.00" : "0"}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={toggleInputMode}
                    className="flex size-10 items-center justify-center rounded-full bg-msbl-green-50 text-msbl-green-400 transition-colors hover:bg-msbl-green-100 dark:bg-dark-550 dark:text-dark-green-100 dark:hover:bg-dark-500"
                  >
                    <ArrowDownUp className="size-4" />
                  </button>
                </div>
              </div>

              <p className="text-right text-xs text-meristem-grey-400 dark:text-dark-200">
                ≈{" "}
                {inputMode === "amount"
                  ? `${formatCurrency(displayShares)} Shares`
                  : `₦${formatCurrency(displayAmount)}`}
              </p>

              <div>
                <label className="text-xs font-medium text-meristem-grey-500 dark:text-dark-100">
                  Payment From
                </label>
                <div className="mt-2 flex h-[50px] items-center justify-between rounded-xl border border-meristem-grey-150 bg-meristem-grey-550 px-4 dark:border-dark-400 dark:bg-dark-650">
                  <span className="text-xs text-meristem-grey-500 dark:text-dark-100">
                    NGN Wallet
                  </span>
                  <span className="text-xs font-medium text-meristem-grey-700 dark:text-dark-100">
                    Available: ₦{formatCurrency(MOCK_WALLET_BALANCE)}
                  </span>
                </div>
              </div>

              {validationError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 text-error"
                >
                  <AlertCircle className="size-4" />
                  <span className="text-xs">{validationError}</span>
                </motion.div>
              )}

              <Button
                type="button"
                onClick={handleReviewOrder}
                disabled={!isFormValid}
                className={cn(
                  "mt-4 h-12 w-full rounded-xl text-sm font-medium transition-all",
                  isFormValid
                    ? "bg-msbl-green-400 text-white hover:bg-msbl-green-500 dark:bg-dark-green-100 dark:text-white dark:hover:bg-dark-green-200"
                    : "cursor-not-allowed bg-meristem-grey-200 text-meristem-grey-350 dark:bg-dark-500 dark:text-meristem-grey-350"
                )}
              >
                Review Order
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <ReviewOrderDialog
        isOpen={showReviewDialog}
        onClose={() => setShowReviewDialog(false)}
        onOrderComplete={onClose}
        symbol={symbol}
        stockName={stockName}
        logo={logo}
        sharePrice={sharePrice}
        shares={displayShares}
        processingFee={processingFee}
        walletBalance={MOCK_WALLET_BALANCE}
      />
    </>
  );
}
