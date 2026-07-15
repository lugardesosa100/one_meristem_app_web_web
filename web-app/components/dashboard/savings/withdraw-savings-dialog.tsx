"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogBody,
  SideDialogFooter,
} from "@/components/ui/side-dialog";
import { cn } from "@/lib/utils";
import { SuccessView } from "@/components/dashboard/success-view";
import { useSavingsWithdraw, PERSONAL_SAVINGS_KEY, SAVINGS_TRANSACTIONS_KEY, SAVINGS_DETAIL_KEY } from "@/hooks/use-wealth";
import { handleApiError } from "@/lib/axios";
import { useQueryClient } from "@tanstack/react-query";
import { SecurityPinModal } from "@/components/dashboard/security-pin-modal";

/* ── Constants ── */

const QUICK_AMOUNTS = [10_000, 50_000, 100_000, 250_000, 500_000, 1_000_000];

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

interface WithdrawSavingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  savingsUuid: string;
  savingsName: string;
  currentAmount: number;
  customerId?: string;
}

/* ── Component ── */

export function WithdrawSavingsDialog({
  open,
  onOpenChange,
  savingsUuid,
  savingsName,
  currentAmount,
  customerId,
}: WithdrawSavingsDialogProps) {
  const [amount, setAmount] = useState("");
  const [phase, setPhase] = useState<"amount" | "success">("amount");
  const [pinOpen, setPinOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const queryClient = useQueryClient();
  const { mutate: withdraw, isPending } = useSavingsWithdraw();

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

  const handleWithdraw = useCallback(() => {
    if (parsedAmount <= 0) return;
    if (parsedAmount > currentAmount) {
      toast.error("Withdrawal amount exceeds savings balance");
      return;
    }
    setPinOpen(true);
  }, [parsedAmount, currentAmount]);

  const handlePinSuccess = useCallback(() => {
    withdraw(
      { uuid: savingsUuid, payload: { amount: parsedAmount }, customerId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: PERSONAL_SAVINGS_KEY });
          queryClient.invalidateQueries({ queryKey: [...SAVINGS_TRANSACTIONS_KEY, savingsUuid] });
          queryClient.invalidateQueries({ queryKey: [...SAVINGS_DETAIL_KEY, savingsUuid] });
          setPhase("success");
        },
        onError: (error) => {
          const apiError = handleApiError(error);
          toast.error(apiError.message);
        },
      },
    );
  }, [parsedAmount, savingsUuid, withdraw, queryClient]);

  const handleClose = (v: boolean) => {
    if (!v) {
      setPhase("amount");
      setAmount("");
    }
    onOpenChange(v);
  };

  const exceedsBalance = parsedAmount > currentAmount;

  return (
    <>
    <SideDialog open={open} onOpenChange={handleClose}>
      <SideDialogContent className="sm:max-w-[484px]">
        {phase === "amount" ? (
          <>
            <SideDialogHeader>
              <SideDialogTitle>Withdraw — {savingsName}</SideDialogTitle>
            </SideDialogHeader>

            <SideDialogBody className="space-y-8">
              {/* Savings Balance */}
              <div className="flex items-center justify-between rounded-lg bg-meristem-grey-350 px-4 py-3 dark:border-dark-300 dark:bg-dark-650">
                <span className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                  Available Balance
                </span>
                <span className="text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
                  ₦ {formatCurrency(currentAmount)}
                </span>
              </div>

              {/* Amount Input */}
              <div className="space-y-2">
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
                {exceedsBalance && (
                  <p className="text-center text-xs text-red-500">
                    Amount exceeds available balance
                  </p>
                )}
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
            </SideDialogBody>

            <SideDialogFooter>
              <button
                type="button"
                disabled={parsedAmount <= 0 || exceedsBalance || isPending}
                onClick={handleWithdraw}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-dark-750 py-3.5 text-sm font-normal text-white transition-colors hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-meristem-grey-175 dark:text-dark-800 dark:hover:bg-dark-200"
              >
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Withdraw
              </button>
            </SideDialogFooter>
          </>
        ) : (
          <>
            <SideDialogHeader showBack={false} showClose>
              <span className="sr-only">Withdrawal Successful</span>
            </SideDialogHeader>
            <SuccessView
              title="Withdrawal Successful!"
              description={`₦${formatCurrency(parsedAmount)} has been withdrawn from your ${savingsName}.`}
              actions={[
                {
                  label: "Done",
                  variant: "primary",
                  onClick: () => {
                    handleClose(false);
                    router.push("/mwml");
                    router.refresh();
                  },
                },
              ]}
            />
          </>
        )}
      </SideDialogContent>
    </SideDialog>

    <SecurityPinModal
      open={pinOpen}
      onOpenChange={setPinOpen}
      onSuccess={handlePinSuccess}
    />
    </>
  );
}
