"use client";

import { useState, useMemo, useCallback } from "react";
import { CalendarDays, ChevronDown, Loader2, X } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogDescription,
  SideDialogBody,
  SideDialogFooter,
} from "@/components/ui/side-dialog";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { FormSelect } from "@/components/ui/form-select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CautionIcon } from "@/components/svgs";
import { PreviewSavings } from "./preview-savings";
import { SuccessView } from "@/components/dashboard/success-view";
import { usePersonalSavingsPreview, usePersonalSavingsCreate, PERSONAL_SAVINGS_KEY } from "@/hooks/use-wealth";
import { useWalletStore } from "@/store";
import { handleApiError } from "@/lib/axios";
import { useQueryClient } from "@tanstack/react-query";
import type { PersonalSavingsPreviewData } from "@/lib/types/wealth";

/* ── Constants ── */

const CATEGORIES = [
  { id: "house", name: "House", emoji: "🏠" },
  { id: "school", name: "School", emoji: "🎓" },
  { id: "car", name: "Car", emoji: "🏎️" },
  { id: "birthday", name: "Birthday", emoji: "🎂" },
  { id: "gadgets", name: "Gadgets", emoji: "💻" },
  { id: "medical", name: "Medical", emoji: "🏥" },
  { id: "vacation", name: "Vacation", emoji: "✈️" },
  { id: "emergency", name: "Emergency", emoji: "💼" },
  { id: "wedding", name: "Wedding", emoji: "💒" },
  { id: "others", name: "Others", emoji: "🎯" },
];

const DAYS_OF_WEEK = [
  { id: "monday", name: "Monday" },
  { id: "tuesday", name: "Tuesday" },
  { id: "wednesday", name: "Wednesday" },
  { id: "thursday", name: "Thursday" },
  { id: "friday", name: "Friday" },
  { id: "saturday", name: "Saturday" },
  { id: "sunday", name: "Sunday" },
];

const TIME_OPTIONS = [
  { id: "06:00", name: "6:00 AM" },
  { id: "07:00", name: "7:00 AM" },
  { id: "08:00", name: "8:00 AM" },
  { id: "09:00", name: "9:00 AM" },
  { id: "10:00", name: "10:00 AM" },
  { id: "11:00", name: "11:00 AM" },
  { id: "12:00", name: "12:00 PM" },
  { id: "13:00", name: "1:00 PM" },
  { id: "14:00", name: "2:00 PM" },
  { id: "15:00", name: "3:00 PM" },
  { id: "16:00", name: "4:00 PM" },
  { id: "17:00", name: "5:00 PM" },
  { id: "18:00", name: "6:00 PM" },
];

const FUNDING_METHODS = [
  { id: "wallet", name: "Wallet" },
  { id: "card", name: "Card" },
  { id: "bank-transfer", name: "Bank Transfer" },
];

const FREQUENCY_MAP: Record<string, string> = {
  Daily: "DAILY",
  Weekly: "WEEKLY",
  Monthly: "MONTHLY",
};

type Frequency = "Daily" | "Weekly" | "Monthly";
const FREQUENCIES: Frequency[] = ["Daily", "Weekly", "Monthly"];

/* ── Props ── */

interface CreateTargetSavingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/* ── Component ── */

export function CreateTargetSavingsDialog({
  open,
  onOpenChange,
}: CreateTargetSavingsDialogProps) {
  const [category, setCategory] = useState("");
  const [customName, setCustomName] = useState("");
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [targetAmount, setTargetAmount] = useState("");
  const [frequency, setFrequency] = useState<Frequency>("Monthly");
  const [dayOfWeek, setDayOfWeek] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [fundingMethod, setFundingMethod] = useState("");
  const [lockSavings, setLockSavings] = useState(false);
  const [interestSavings, setInterestSavings] = useState(true);
  const [phase, setPhase] = useState<"form" | "setup" | "preview" | "success">("form");
  const [previewData, setPreviewData] = useState<PersonalSavingsPreviewData | null>(null);

  const queryClient = useQueryClient();
  const { symplusAccountNo } = useWalletStore();
  const { mutate: previewSavings, isPending: isPreviewing } = usePersonalSavingsPreview();
  const { mutate: createSavings, isPending: isCreating } = usePersonalSavingsCreate();

  const selectedCat = CATEGORIES.find((c) => c.id === category);
  const savingsName =
    category === "others"
      ? customName.trim() || "Target Savings"
      : selectedCat?.name
        ? `${selectedCat.name} Savings`
        : "Target Savings";

  const parsedAmount = parseFloat(targetAmount.replace(/,/g, "")) || 0;

  const savingsBreakdown = useMemo(() => {
    if (!parsedAmount || !startDate || !endDate) return null;

    const diffTime = endDate.getTime() - startDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) return null;

    let periods: number;
    let periodLabel: string;

    switch (frequency) {
      case "Daily":
        periods = diffDays;
        periodLabel = "every day";
        break;
      case "Weekly":
        periods = Math.ceil(diffDays / 7);
        periodLabel = "every week";
        break;
      case "Monthly":
        periods = Math.ceil(diffDays / 30);
        periodLabel = "every month";
        break;
    }

    const perPeriod = parsedAmount / periods;
    return { total: parsedAmount, perPeriod, periodLabel };
  }, [parsedAmount, startDate, endDate, frequency]);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);

  const formatWithCommas = (value: string) => {
    const [integer, decimal] = value.split(".");
    const formatted = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return decimal !== undefined ? `${formatted}.${decimal}` : formatted;
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9.]/g, "");
    const parts = raw.split(".");
    const sanitized = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : raw;
    setTargetAmount(sanitized);
  };

  const buildPayload = useCallback(() => {
    return {
      savingsName,
      targetAmount: parsedAmount,
      frequency: FREQUENCY_MAP[frequency] || "MONTHLY",
      isInterestSavings: interestSavings,
      ...(startDate ? { startDate: startDate.toISOString().split("T")[0] } : {}),
      maturityDate: endDate
        ? endDate.toISOString().split("T")[0]
        : (() => {
            const d = new Date();
            d.setFullYear(d.getFullYear() + 1);
            return d.toISOString().split("T")[0];
          })(),
      allowAccess: !lockSavings,
      symplusAccountNo: symplusAccountNo ?? "",
    };
  }, [savingsName, parsedAmount, frequency, interestSavings, startDate, endDate, lockSavings, symplusAccountNo]);

  const handlePreview = useCallback(() => {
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
  }, [buildPayload, previewSavings]);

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
      setPhase("form");
      setCategory("");
      setCustomName("");
      setTargetAmount("");
      setFrequency("Monthly");
      setDayOfWeek("");
      setPreferredTime("");
      setStartDate(undefined);
      setEndDate(undefined);
      setFundingMethod("");
      setLockSavings(false);
      setInterestSavings(true);
      setPreviewData(null);
    }
    onOpenChange(v);
  };

  const isFormValid = category && parsedAmount > 0 && endDate != null;

  return (
    <>
    <SideDialog open={open} onOpenChange={handleClose}>
      <SideDialogContent className="sm:max-w-[484px]">

        {/* ── Phase 1: Create a Plan ── */}
        {phase === "form" ? (
          <>
        <SideDialogHeader>
          <SideDialogTitle>Create a Plan</SideDialogTitle>
          <SideDialogDescription>
            Setup a target savings goal e.g Rent, or Detty December
          </SideDialogDescription>
        </SideDialogHeader>

        <SideDialogBody className="space-y-5">
          {/* Category */}
          <div className="space-y-1.5">
            <Label className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
              What are you saving for?
            </Label>
            <button
              type="button"
              onClick={() => setCategoryModalOpen(true)}
              className={cn(
                "flex h-12 w-full items-center justify-between rounded-md border border-neutral-350 bg-neutral-50 px-3 text-sm shadow-xs transition-colors dark:border-dark-300 dark:bg-dark-650",
                category
                  ? "text-meristem-grey-600 dark:text-dark-100"
                  : "text-meristem-grey-300 dark:text-meristem-grey-300",
              )}
            >
              {category
                ? (() => {
                    const cat = CATEGORIES.find((c) => c.id === category);
                    return cat ? `${cat.emoji}  ${cat.name}` : "Select a Category";
                  })()
                : "Select a Category"}
              <ChevronDown className="h-4 w-4 text-meristem-grey-400" />
            </button>
          </div>

          {/* Custom Name (only when Others is selected) */}
          {category === "others" && (
            <div className="space-y-1.5">
              <Label className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
                Savings Name
              </Label>
              <Input
                type="text"
                placeholder="e.g. Detty December Fund"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="h-12"
              />
            </div>
          )}

          {/* Target Amount */}
          <div className="space-y-1.5">
            <Label className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
              Target Amount
            </Label>
            <Input
              type="text"
              inputMode="decimal"
              placeholder="₦ 50,000"
              value={targetAmount ? formatWithCommas(targetAmount) : ""}
              onChange={handleAmountChange}
              className="h-12"
            />
          </div>

          {/* Preferred Frequency */}
          <div className="space-y-1.5">
            <Label className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
              Preferred Frequency
            </Label>
            <div className="inline-flex w-full rounded-xl border border-meristem-grey-75 bg-meristem-grey-75 p-1 dark:border-dark-500 dark:bg-dark-600">
              {FREQUENCIES.map((freq) => (
                <button
                  key={freq}
                  type="button"
                  onClick={() => setFrequency(freq)}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-1.5 rounded-3xl px-3 py-2.5 text-sm font-light transition-all",
                    frequency === freq
                      ? "bg-mwml-purple-850 text-white shadow-sm dark:bg-dark-100 dark:text-dark-800"
                      : "text-meristem-grey-500 hover:text-meristem-grey-700 dark:text-meristem-grey-300 dark:hover:text-dark-100"
                  )}
                >
                  <CalendarDays className="h-3.5 w-3.5" />
                  {freq}
                </button>
              ))}
            </div>
          </div>

          {/* Day of the week (hidden for Daily) */}
          {frequency !== "Daily" && (
            <div className="space-y-1.5">
              <Label className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
                Day of the week
              </Label>
              <FormSelect
                value={dayOfWeek}
                onValueChange={setDayOfWeek}
                options={DAYS_OF_WEEK}
                placeholder="Select preferred Day"
                className="h-12 data-[size=default]:h-12"
              />
            </div>
          )}

          {/* Preferred Time */}
          <div className="space-y-1.5">
            <Label className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
              Preferred Time
            </Label>
            <FormSelect
              value={preferredTime}
              onValueChange={setPreferredTime}
              options={TIME_OPTIONS}
              placeholder="Select Time"
              className="h-12 data-[size=default]:h-12"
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
                      : "text-meristem-grey-300 dark:text-meristem-grey-300"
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
              End Date
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    "flex h-12 w-full items-center justify-between rounded-md border border-neutral-350 bg-neutral-50 px-3 text-sm shadow-xs transition-colors dark:border-dark-300 dark:bg-dark-650",
                    endDate
                      ? "text-meristem-grey-600 dark:text-dark-100"
                      : "text-meristem-grey-300 dark:text-meristem-grey-300"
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
                  disabled={(date) =>
                    date < (startDate || new Date())
                  }
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Funding Method */}
          <div className="space-y-1.5">
            <Label className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
              Funding Method
            </Label>
            <FormSelect
              value={fundingMethod}
              onValueChange={setFundingMethod}
              options={FUNDING_METHODS}
              placeholder="Select Method"
              className="h-12 data-[size=default]:h-12"
            />
          </div>

          {/* Savings breakdown info */}
          {savingsBreakdown && (
            <div className="flex items-center gap-3 rounded-lg border border-meristem-grey-150 bg-mwml-purple-50 p-3.5 dark:border-dark-300 dark:bg-dark-600">
              <CautionIcon className="h-5 w-5 flex-shrink-0 text-mwml-purple" />
              <p className="text-xs font-light leading-relaxed text-meristem-grey-425 dark:text-meristem-grey-300">
                To reach your target of{" "}
                <span className="font-medium text-meristem-grey-650 dark:text-white">
                  ₦ {formatCurrency(savingsBreakdown.total)}
                </span>{" "}
                you will save{" "}
                <span className="font-medium text-meristem-grey-650 dark:text-white">
                  ₦ {formatCurrency(savingsBreakdown.perPeriod)}
                </span>{" "}
                {savingsBreakdown.periodLabel}
              </p>
            </div>
          )}
        </SideDialogBody>

        <SideDialogFooter>
          <button
            type="button"
            disabled={!isFormValid}
            onClick={() => setPhase("setup")}
            className="w-full rounded-xl bg-meristem-grey-900 py-3.5 text-sm font-normal text-white transition-colors hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-100 dark:text-dark-800 dark:hover:bg-dark-200"
          >
            Continue
          </button>
        </SideDialogFooter>
          </>

        /* ── Phase 2: Savings Setup (Lock & Interest) ── */
        ) : phase === "setup" ? (
          <>
        <SideDialogHeader>
          <SideDialogTitle>Savings Setup</SideDialogTitle>
        </SideDialogHeader>

        <SideDialogBody className="space-y-5">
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
                : "You can make withdrawals from your savings at any time."}
            </p>
          </div>
        </SideDialogBody>

        <SideDialogFooter>
          <button
            type="button"
            disabled={isPreviewing}
            onClick={handlePreview}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-meristem-grey-900 py-3.5 text-sm font-normal text-white transition-colors hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-100 dark:text-dark-800 dark:hover:bg-dark-200"
          >
            {isPreviewing && <Loader2 className="h-4 w-4 animate-spin" />}
            Preview Savings Plan
          </button>
        </SideDialogFooter>
          </>

        /* ── Phase 3: Preview ── */
        ) : phase === "preview" ? (
          <PreviewSavings
            icon={selectedCat?.emoji}
            planName={savingsName}
            isSubmitting={isCreating}
            rows={[
              { label: "Start Date", value: startDate ? format(startDate, "do MMMM, yyyy") : "—" },
              { label: "Maturity Date", value: endDate ? format(endDate, "do MMMM, yyyy") : "—" },
              {
                label: "Frequency",
                value: savingsBreakdown
                  ? `${frequency} (₦ ${formatCurrency(savingsBreakdown.perPeriod)})`
                  : frequency,
              },
              {
                label: "Interest",
                value: previewData?.interestRate != null
                  ? `${previewData.interestRate}% P.A`
                  : "—",
              },
              {
                label: "Funding Method",
                value: FUNDING_METHODS.find((m) => m.id === fundingMethod)?.name ?? (fundingMethod || "Wallet"),
              },
              {
                label: "Expected Interest Amount",
                value: previewData?.estimatedInterest != null
                  ? `₦ ${formatCurrency(previewData.estimatedInterest)}`
                  : "—",
              },
              {
                label: "Gross Maturity Amount",
                value: previewData?.totalExpectedAmount != null
                  ? `₦ ${formatCurrency(previewData.totalExpectedAmount)}`
                  : savingsBreakdown
                    ? `₦ ${formatCurrency(savingsBreakdown.total)}`
                    : "—",
              },
              { label: "Tax on Interest (WHT)", value: "10.0% of Accrued Interest" },
              {
                label: "Net Maturity Amount",
                value: previewData?.totalExpectedAmount != null
                  ? `₦ ${formatCurrency(previewData.totalExpectedAmount)}`
                  : savingsBreakdown
                    ? `₦ ${formatCurrency(savingsBreakdown.total)}`
                    : "—",
              },
              { label: "Lock Savings", value: lockSavings ? "Yes" : "No" },
              { label: "Interest on Savings", value: interestSavings ? "Yes" : "No" },
            ]}
            confirmLabel="Confirm Savings"
            onConfirm={handleCreate}
          />

        /* ── Phase 4: Success ── */
        ) : (
          <>
          <SideDialogHeader showBack={false} showClose={true}>
            <span className="sr-only">Goal Created Successfully</span>
          </SideDialogHeader>
          <SuccessView
            title="Goal Created Successfully!"
            description="Your savings journey has officially begun. Every step takes you closer to your goal keep it up!"
            actions={[
              {
                label: "Go to Dashboard",
                variant: "primary",
                onClick: () => handleClose(false),
              },
              {
                label: "View Goal",
                variant: "secondary",
                onClick: () => handleClose(false),
              },
            ]}
          />
          </>
        )}
      </SideDialogContent>
    </SideDialog>

    {/* Savings Category Modal */}
    <Dialog open={categoryModalOpen} onOpenChange={setCategoryModalOpen}>
      <DialogContent
        showCloseButton={false}
        className="gap-0 rounded-2xl border-0 px-6 pb-8 pt-6 sm:max-w-[420px]"
      >
        <div className="flex items-center justify-between">
          <DialogPrimitive.Title className="font-sans text-lg font-medium text-meristem-grey-650 dark:text-dark-100">
            Savings Category
          </DialogPrimitive.Title>
          <DialogPrimitive.Close
            className="flex size-8 items-center justify-center rounded-full text-meristem-grey-425 transition-colors hover:bg-meristem-grey-75 hover:text-meristem-grey-650 dark:text-dark-200 dark:hover:bg-dark-600 dark:hover:text-dark-100"
          >
            <X className="size-5" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.id);
                if (cat.id !== "others") setCustomName("");
                setCategoryModalOpen(false);
              }}
              className={cn(
                "flex flex-col items-center gap-2 rounded-xl border px-3 py-4 transition-colors",
                category === cat.id
                  ? "border-mwml-purple-850 bg-mwml-purple-50 dark:border-dark-100 dark:bg-dark-600"
                  : "border-meristem-grey-150 bg-white hover:border-meristem-grey-300 hover:bg-meristem-grey-50 dark:border-dark-500 dark:bg-dark-700 dark:hover:border-dark-400 dark:hover:bg-dark-600",
              )}
            >
              <span className="text-3xl">{cat.emoji}</span>
              <span className="font-sans text-xs font-normal text-meristem-grey-650 dark:text-dark-100">
                {cat.name}
              </span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
}
