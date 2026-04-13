"use client";

import { useState, useRef } from "react";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogBody,
  SideDialogFooter,
} from "@/components/ui/side-dialog";
import { cn } from "@/lib/utils";
import { CautionIcon } from "@/components/svgs";
import { SuccessView } from "@/components/dashboard/success-view";

/* ── Constants ── */

const QUICK_AMOUNTS = [10_000, 50_000, 100_000, 250_000, 500_000, 1_000_000];

const WALLET_BALANCE = 600_000; // TODO: replace with useWalletBalance()

/* ── Helpers ── */

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatWithCommas(value: string) {
  const [integer, decimal] = value.split(".");
  const formatted = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return decimal !== undefined ? `${formatted}.${decimal}` : formatted;
}

/* ── Props ── */

interface FlexibleSavingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/* ── Component ── */

export function FlexibleSavingsDialog({
  open,
  onOpenChange,
}: FlexibleSavingsDialogProps) {
  const [amount, setAmount] = useState("");
  const [phase, setPhase] = useState<"amount" | "preview" | "success">("amount");
  const inputRef = useRef<HTMLInputElement>(null);

  const parsedAmount = parseFloat(amount.replace(/,/g, "")) || 0;

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9.]/g, "");
    const parts = raw.split(".");
    const sanitized =
      parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : raw;
    setAmount(sanitized);
  };

  const handleQuickAmount = (value: number) => {
    setAmount(String(value));
    inputRef.current?.focus();
  };

  const handleClose = (v: boolean) => {
    if (!v) {
      setPhase("amount");
      setAmount("");
    }
    onOpenChange(v);
  };

  return (
    <SideDialog open={open} onOpenChange={handleClose}>
      <SideDialogContent className="sm:max-w-[484px]">
        {phase === "amount" ? (
          <>
            <SideDialogHeader>
              <SideDialogTitle>Amount To Save</SideDialogTitle>
            </SideDialogHeader>

            <SideDialogBody className="space-y-8">
              {/* Wallet Balance */}
              <div className="flex items-center bg-meristem-grey-350 justify-between rounded-lg px-4 py-3 dark:border-dark-300 dark:bg-dark-650">
                <span className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                  Wallet Balance
                </span>
                <span className="text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
                  {formatCurrency(WALLET_BALANCE)}.00
                </span>
              </div>

              {/* Amount Input */}
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-4xl font-light text-meristem-grey-650 dark:text-white sm:text-5xl">
                  ₦
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  inputMode="decimal"
                  value={amount ? formatWithCommas(amount) : ""}
                  onChange={handleAmountChange}
                  placeholder="0"
                  size={Math.max((amount ? formatWithCommas(amount) : "0").length, 1)}
                  className="bg-transparent text-4xl font-light text-meristem-grey-650 outline-none placeholder:text-meristem-grey-300 dark:text-white dark:placeholder:text-meristem-grey-500 sm:text-5xl"
                  style={{ width: `${Math.max((amount ? formatWithCommas(amount) : "0").length, 1)}ch` }}
                />
              </div>

              {/* Quick Amount Chips */}
              <div className="grid grid-cols-3 gap-3">
                {QUICK_AMOUNTS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleQuickAmount(val)}
                    className={cn(
                      "rounded-lg px-3 py-2.5 text-sm font-normal transition-colors",
                      parsedAmount === val
                        ? "bg-mwml-purple-50 text-mwml-purple-850 dark:border-dark-100 dark:bg-dark-600 dark:text-dark-100"
                        : "bg-neutral text-meristem-grey-650 hover:border-meristem-grey-300 dark:border-dark-500 dark:bg-dark-700 dark:text-dark-100 dark:hover:border-dark-400",
                    )}
                  >
                    {formatCurrency(val)}
                  </button>
                ))}
              </div>

              {/* Info Banner */}
              <div className="flex items-center gap-3 rounded-lg border border-meristem-grey-150 bg-mwml-purple-50 p-3.5 dark:border-dark-300 dark:bg-dark-600">
                <CautionIcon className="h-5 w-5 flex-shrink-0 text-mwml-purple" />
                <p className="text-xs font-light leading-relaxed text-meristem-grey-425 dark:text-meristem-grey-300">
                  You can make up to three withdrawals each month from your
                  Flexible Savings
                </p>
              </div>
            </SideDialogBody>

            <SideDialogFooter>
              <button
                type="button"
                disabled={parsedAmount <= 0}
                onClick={() => setPhase("preview")}
                className="w-full rounded-xl bg-dark-750 py-3.5 text-sm font-normal text-white transition-colors hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-meristem-grey-175 dark:text-dark-800 dark:hover:bg-dark-200"
              >
                Preview Savings
              </button>
            </SideDialogFooter>
          </>
        ) : phase === "preview" ? (
          <>
            <SideDialogHeader>
              <SideDialogTitle>Preview Flexible Savings</SideDialogTitle>
            </SideDialogHeader>

            <SideDialogBody>
              <div className="divide-y divide-neutral-350 rounded-lg bg-meristem-grey-350 px-4 dark:divide-dark-500 dark:bg-meristem-grey-350/10">
                <div className="flex items-center justify-between py-4">
                  <span className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                    Interest
                  </span>
                  <span className="text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                    29% P.A
                  </span>
                </div>
                <div className="flex items-center justify-between py-4">
                  <span className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                    Funding method
                  </span>
                  <span className="text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                    Wallet
                  </span>
                </div>
                <div className="flex items-center justify-between py-4">
                  <span className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                    Amount
                  </span>
                  <span className="text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                    ₦ {formatCurrency(parsedAmount)}
                  </span>
                </div>
              </div>
            </SideDialogBody>

            <SideDialogFooter>
              <button
                type="button"
                onClick={() => {
                  // TODO: call API to save
                  setPhase("success");
                }}
                className="w-full rounded-xl bg-dark-750 py-3.5 text-sm font-normal text-white transition-colors hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-meristem-grey-175 dark:text-dark-800 dark:hover:bg-dark-200"
              >
                Confirm Savings
              </button>
            </SideDialogFooter>
          </>
        ) : (
          <>
            <SideDialogHeader showBack={false} showClose>
              <span className="sr-only">Savings Confirmed</span>
            </SideDialogHeader>
            <SuccessView
              title="Saved Successfully!"
              description="Your flexible savings has been funded. Your money is now earning interest daily."
              actions={[
                {
                  label: "Go to Dashboard",
                  variant: "primary",
                  onClick: () => handleClose(false),
                },
              ]}
            />
          </>
        )}
      </SideDialogContent>
    </SideDialog>
  );
}
