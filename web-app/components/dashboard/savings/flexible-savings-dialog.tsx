"use client";

import { useState, useRef, useCallback } from "react";
import { CalendarDays, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogBody,
  SideDialogFooter,
} from "@/components/ui/side-dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CautionIcon } from "@/components/svgs";
import { SuccessView } from "@/components/dashboard/success-view";
import { useWalletStore } from "@/store";
import { usePersonalSavingsPreview, usePersonalSavingsCreate, PERSONAL_SAVINGS_KEY } from "@/hooks/use-wealth";
import { handleApiError } from "@/lib/axios";
import { useQueryClient } from "@tanstack/react-query";
import type { PersonalSavingsPreviewData } from "@/lib/types/wealth";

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
  const [savingsName, setSavingsName] = useState("Flexible Savings");
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [lockSavings, setLockSavings] = useState(false);
  const [interestSavings, setInterestSavings] = useState(true);
  const [phase, setPhase] = useState<"amount" | "setup" | "preview" | "success">("amount");
  const [previewData, setPreviewData] = useState<PersonalSavingsPreviewData | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { availableBalance, symplusAccountNo } = useWalletStore();
  const queryClient = useQueryClient();

  const { mutate: previewSavings, isPending: isPreviewing } = usePersonalSavingsPreview();
  const { mutate: createSavings, isPending: isCreating } = usePersonalSavingsCreate();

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

  const buildPayload = useCallback(() => {
    const maturityDate = endDate
      ? endDate.toISOString().split("T")[0]
      : (() => {
          const d = new Date();
          d.setFullYear(d.getFullYear() + 1);
          return d.toISOString().split("T")[0];
        })();

    return {
      savingsName: savingsName.trim() || "Flexible Savings",
      targetAmount: parsedAmount,
      frequency: "JUST_THIS_ONCE",
      isInterestSavings: interestSavings,
      ...(startDate ? { startDate: startDate.toISOString().split("T")[0] } : {}),
      maturityDate,
      allowAccess: !lockSavings,
      symplusAccountNo: symplusAccountNo ?? "",
    };
  }, [parsedAmount, savingsName, startDate, endDate, interestSavings, lockSavings, symplusAccountNo]);

  const isSetupValid = savingsName.trim().length > 0 && endDate != null;

  const handlePreview = useCallback(() => {
    if (parsedAmount <= 0 || !isSetupValid) return;
    const payload = buildPayload();
    previewSavings(payload, {
      onSuccess: (res) => {
        setPreviewData(res.data);
        setPhase("preview");
      },
      onError: (error) => {
        const apiError = handleApiError(error);
        toast.error(apiError.message);
      },
    });
  }, [parsedAmount, isSetupValid, buildPayload, previewSavings]);

  const handleCreate = useCallback(() => {
    const payload = buildPayload();
    createSavings(payload, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: PERSONAL_SAVINGS_KEY });
        setPhase("success");
      },
      onError: (error) => {
        const apiError = handleApiError(error);
        toast.error(apiError.message);
      },
    });
  }, [buildPayload, createSavings, queryClient]);

  const handleClose = (v: boolean) => {
    if (!v) {
      setPhase("amount");
      setAmount("");
      setSavingsName("Flexible Savings");
      setStartDate(undefined);
      setEndDate(undefined);
      setLockSavings(false);
      setInterestSavings(true);
      setPreviewData(null);
    }
    onOpenChange(v);
  };

  return (
    <SideDialog open={open} onOpenChange={handleClose}>
      <SideDialogContent className="sm:max-w-[484px]">
        {/* ── Phase 1: Amount ── */}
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
                  ₦ {formatCurrency(availableBalance)}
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
            </SideDialogBody>

            <SideDialogFooter>
              <button
                type="button"
                disabled={parsedAmount <= 0}
                onClick={() => setPhase("setup")}
                className="w-full rounded-xl bg-dark-750 py-3.5 text-sm font-normal text-white transition-colors hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-meristem-grey-175 dark:text-dark-800 dark:hover:bg-dark-200"
              >
                Continue
              </button>
            </SideDialogFooter>
          </>

        /* ── Phase 2: Savings Setup ── */
        ) : phase === "setup" ? (
          <>
            <SideDialogHeader>
              <SideDialogTitle>Savings Setup</SideDialogTitle>
            </SideDialogHeader>

            <SideDialogBody className="space-y-5">
              {/* Savings Name */}
              <div className="space-y-1.5">
                <Label className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
                  Savings Name
                </Label>
                <input
                  type="text"
                  value={savingsName}
                  onChange={(e) => setSavingsName(e.target.value)}
                  placeholder="e.g. My Flexible Savings"
                  className="flex h-12 w-full rounded-md border border-neutral-350 bg-neutral-50 px-3 text-sm shadow-xs transition-colors placeholder:text-meristem-grey-300 focus:border-meristem-grey-400 focus:outline-none dark:border-dark-300 dark:bg-dark-650 dark:text-dark-100 dark:placeholder:text-meristem-grey-300"
                />
              </div>

              {/* Start Date */}
              <div className="space-y-1.5">
                <Label className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
                  Start Date
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className={cn(
                        "flex h-12 w-full items-center justify-between rounded-md border border-neutral-350 bg-neutral-50 px-3 text-sm shadow-xs transition-colors dark:border-dark-300 dark:bg-dark-650",
                        startDate
                          ? "text-meristem-grey-600 dark:text-dark-100"
                          : "text-meristem-grey-300 dark:text-meristem-grey-300",
                      )}
                    >
                      {startDate ? format(startDate, "PPP") : "Select Start Date"}
                      <CalendarDays className="h-4 w-4 text-meristem-grey-400" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      disabled={(date) => date < new Date()}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* End Date */}
              <div className="space-y-1.5">
                <Label className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
                  End Date (Maturity)
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className={cn(
                        "flex h-12 w-full items-center justify-between rounded-md border border-neutral-350 bg-neutral-50 px-3 text-sm shadow-xs transition-colors dark:border-dark-300 dark:bg-dark-650",
                        endDate
                          ? "text-meristem-grey-600 dark:text-dark-100"
                          : "text-meristem-grey-300 dark:text-meristem-grey-300",
                      )}
                    >
                      {endDate ? format(endDate, "PPP") : "Select End Date"}
                      <CalendarDays className="h-4 w-4 text-meristem-grey-400" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      disabled={(date) => date < (startDate || new Date())}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Toggles */}
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-lg border border-meristem-grey-150 px-4 py-3 dark:border-dark-300">
                  <div>
                    <p className="text-sm font-normal text-meristem-grey-650 dark:text-white">
                      Lock Savings
                    </p>
                    <p className="text-xs font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                      Restrict withdrawals until maturity
                    </p>
                  </div>
                  <Switch
                    checked={lockSavings}
                    onCheckedChange={setLockSavings}
                  />
                </div>

                <div className="flex items-center justify-between rounded-lg border border-meristem-grey-150 px-4 py-3 dark:border-dark-300">
                  <div>
                    <p className="text-sm font-normal text-meristem-grey-650 dark:text-white">
                      Interest on Savings
                    </p>
                    <p className="text-xs font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                      Earn interest on your savings
                    </p>
                  </div>
                  <Switch
                    checked={interestSavings}
                    onCheckedChange={setInterestSavings}
                  />
                </div>
              </div>

              {/* Info Banner */}
              <div className="flex items-center gap-3 rounded-lg border border-meristem-grey-150 bg-mwml-purple-50 p-3.5 dark:border-dark-300 dark:bg-dark-600">
                <CautionIcon className="h-5 w-5 flex-shrink-0 text-mwml-purple" />
                <p className="text-xs font-light leading-relaxed text-meristem-grey-425 dark:text-meristem-grey-300">
                  {lockSavings
                    ? "Your savings will be locked and you won't be able to withdraw until maturity."
                    : "You can make up to three withdrawals each month from your Flexible Savings"}
                </p>
              </div>
            </SideDialogBody>

            <SideDialogFooter>
              <button
                type="button"
                disabled={!isSetupValid || isPreviewing}
                onClick={handlePreview}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-dark-750 py-3.5 text-sm font-normal text-white transition-colors hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-meristem-grey-175 dark:text-dark-800 dark:hover:bg-dark-200"
              >
                {isPreviewing && <Loader2 className="h-4 w-4 animate-spin" />}
                Preview Savings
              </button>
            </SideDialogFooter>
          </>

        /* ── Phase 3: Preview ── */
        ) : phase === "preview" ? (
          <>
            <SideDialogHeader>
              <SideDialogTitle>Preview Flexible Savings</SideDialogTitle>
            </SideDialogHeader>

            <SideDialogBody>
              <div className="divide-y divide-neutral-350 rounded-lg bg-meristem-grey-350 px-4 dark:divide-dark-500 dark:bg-meristem-grey-350/10">
                <div className="flex items-center justify-between py-4">
                  <span className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                    Savings Name
                  </span>
                  <span className="text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                    {previewData?.savingsName ?? savingsName}
                  </span>
                </div>
                <div className="flex items-center justify-between py-4">
                  <span className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                    Amount
                  </span>
                  <span className="text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                    ₦ {formatCurrency(previewData?.targetAmount ?? parsedAmount)}
                  </span>
                </div>
                {previewData?.interestRate != null && (
                  <div className="flex items-center justify-between py-4">
                    <span className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                      Interest Rate
                    </span>
                    <span className="text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                      {previewData.interestRate}% P.A
                    </span>
                  </div>
                )}
                {previewData?.estimatedInterest != null && (
                  <div className="flex items-center justify-between py-4">
                    <span className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                      Estimated Interest
                    </span>
                    <span className="text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                      ₦ {formatCurrency(previewData.estimatedInterest)}
                    </span>
                  </div>
                )}
                {previewData?.totalExpectedAmount != null && (
                  <div className="flex items-center justify-between py-4">
                    <span className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                      Total Expected
                    </span>
                    <span className="text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                      ₦ {formatCurrency(previewData.totalExpectedAmount)}
                    </span>
                  </div>
                )}
                {previewData?.durationDays != null && (
                  <div className="flex items-center justify-between py-4">
                    <span className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                      Duration
                    </span>
                    <span className="text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                      {previewData.durationDays} days
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between py-4">
                  <span className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                    Lock Savings
                  </span>
                  <span className="text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                    {lockSavings ? "Yes" : "No"}
                  </span>
                </div>
                <div className="flex items-center justify-between py-4">
                  <span className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                    Interest on Savings
                  </span>
                  <span className="text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                    {interestSavings ? "Yes" : "No"}
                  </span>
                </div>
                <div className="flex items-center justify-between py-4">
                  <span className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                    Funding Method
                  </span>
                  <span className="text-sm font-light text-meristem-grey-650 dark:text-dark-100">
                    Wallet
                  </span>
                </div>
              </div>
            </SideDialogBody>

            <SideDialogFooter>
              <button
                type="button"
                disabled={isCreating}
                onClick={handleCreate}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-dark-750 py-3.5 text-sm font-normal text-white transition-colors hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-meristem-grey-175 dark:text-dark-800 dark:hover:bg-dark-200"
              >
                {isCreating && <Loader2 className="h-4 w-4 animate-spin" />}
                Continue
              </button>
            </SideDialogFooter>
          </>

        /* ── Phase 4: Success ── */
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
