"use client";

import { useRef, type ChangeEvent } from "react";
import { cn } from "@/lib/utils";

const QUICK_AMOUNTS = [10_000, 50_000, 100_000, 500_000, 1_000_000, 2_000_000];

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

function formatDigits(digits: string): string {
  if (!digits) return "";
  const n = parseInt(digits, 10);
  if (!Number.isFinite(n)) return "";
  return n.toLocaleString("en-US");
}

interface AmountInputProps {
  valueDigits: string;
  onChangeDigits: (digits: string) => void;
  balanceLabel?: string;
  currencySymbol?: string;
  quickAmounts?: number[];
  disabled?: boolean;
}

export function AmountInput({
  valueDigits,
  onChangeDigits,
  balanceLabel,
  currencySymbol = "₦",
  quickAmounts = QUICK_AMOUNTS,
  disabled = false,
}: AmountInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAmountChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChangeDigits(digitsOnly(e.target.value));
  };

  const handleQuickAmount = (value: number) => {
    onChangeDigits(String(value));
    inputRef.current?.focus();
  };

  const selectedQuick = parseInt(valueDigits || "0", 10);

  return (
    <div className="space-y-4">
      <div className="space-y-1 text-center">
        <label className="sr-only" htmlFor="lifestyle-amount">
          Enter Amount
        </label>
        <p className="text-xs text-meristem-grey-400 dark:text-dark-200">Enter Amount</p>
        <div className="flex items-baseline justify-center gap-1">
          <span className="text-3xl font-light text-meristem-grey-650 dark:text-white sm:text-4xl">
            {currencySymbol}
          </span>
          <input
            id="lifestyle-amount"
            ref={inputRef}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            disabled={disabled}
            value={formatDigits(valueDigits)}
            onChange={handleAmountChange}
            placeholder="0"
            className="min-w-[1ch] bg-transparent text-3xl font-light text-meristem-grey-650 outline-none placeholder:text-meristem-grey-300 dark:text-white dark:placeholder:text-dark-400 sm:text-4xl"
            style={{ width: `${Math.max(formatDigits(valueDigits).length || 1, 1)}ch` }}
          />
        </div>
        {balanceLabel && (
          <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{balanceLabel}</p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {quickAmounts.map((val) => (
          <button
            key={val}
            type="button"
            disabled={disabled}
            onClick={() => handleQuickAmount(val)}
            className={cn(
              "rounded-lg px-3 py-2.5 text-sm font-normal transition-colors",
              selectedQuick === val
                ? "bg-[#003DA5]/10 text-[#003DA5] dark:bg-[#003DA5]/20"
                : "bg-meristem-grey-75 text-meristem-grey-650 hover:bg-meristem-grey-150 dark:bg-dark-600 dark:text-dark-100 dark:hover:bg-dark-500"
            )}
          >
            {currencySymbol}{formatDigits(String(val))}
          </button>
        ))}
      </div>
    </div>
  );
}
