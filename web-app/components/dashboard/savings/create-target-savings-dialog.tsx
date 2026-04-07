"use client";

import { useState, useMemo } from "react";
import { CalendarDays } from "lucide-react";
import { format } from "date-fns";
import {
  SideDialog,
  SideDialogContent,
  SideDialogHeader,
  SideDialogTitle,
  SideDialogDescription,
  SideDialogBody,
  SideDialogFooter,
} from "@/components/ui/side-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormSelect } from "@/components/ui/form-select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/* ── Constants ── */

const CATEGORIES = [
  { id: "rent", name: "Rent" },
  { id: "vacation", name: "Vacation" },
  { id: "education", name: "Education" },
  { id: "emergency", name: "Emergency Fund" },
  { id: "wedding", name: "Wedding" },
  { id: "gadget", name: "Gadget" },
  { id: "detty-december", name: "Detty December" },
  { id: "other", name: "Other" },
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
  const [targetAmount, setTargetAmount] = useState("");
  const [frequency, setFrequency] = useState<Frequency>("Monthly");
  const [dayOfWeek, setDayOfWeek] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [fundingMethod, setFundingMethod] = useState("");

  const savingsBreakdown = useMemo(() => {
    const amount = parseFloat(targetAmount.replace(/,/g, ""));
    if (!amount || !startDate || !endDate || isNaN(amount)) return null;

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

    const perPeriod = amount / periods;
    return {
      total: amount,
      perPeriod,
      periodLabel,
    };
  }, [targetAmount, startDate, endDate, frequency]);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9.]/g, "");
    setTargetAmount(raw);
  };

  return (
    <SideDialog open={open} onOpenChange={onOpenChange}>
      <SideDialogContent className="sm:max-w-[484px]">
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
            <FormSelect
              value={category}
              onValueChange={setCategory}
              options={CATEGORIES}
              placeholder="Select a Category"
              className="h-12"
            />
          </div>

          {/* Target Amount */}
          <div className="space-y-1.5">
            <Label className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
              Target Amount
            </Label>
            <Input
              type="text"
              inputMode="decimal"
              placeholder="₦ 50,000"
              value={targetAmount}
              onChange={handleAmountChange}
              className="h-12"
            />
          </div>

          {/* Preferred Frequency */}
          <div className="space-y-1.5">
            <Label className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
              Preferred Frequency
            </Label>
            <div className="inline-flex w-full rounded-lg border border-meristem-grey-75 bg-meristem-grey-75 p-1 dark:border-dark-500 dark:bg-dark-600">
              {FREQUENCIES.map((freq) => (
                <button
                  key={freq}
                  type="button"
                  onClick={() => setFrequency(freq)}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2.5 text-sm font-light transition-all",
                    frequency === freq
                      ? "bg-meristem-grey-900 text-white shadow-sm dark:bg-dark-100 dark:text-dark-800"
                      : "text-meristem-grey-500 hover:text-meristem-grey-700 dark:text-meristem-grey-300 dark:hover:text-dark-100"
                  )}
                >
                  <CalendarDays className="h-3.5 w-3.5" />
                  {freq}
                </button>
              ))}
            </div>
          </div>

          {/* Day of the week */}
          <div className="space-y-1.5">
            <Label className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
              Day of the week
            </Label>
            <FormSelect
              value={dayOfWeek}
              onValueChange={setDayOfWeek}
              options={DAYS_OF_WEEK}
              placeholder="Select preferred Day"
              className="h-12"
            />
          </div>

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
              className="h-12"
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
              className="h-12"
            />
          </div>

          {/* Savings breakdown info */}
          {savingsBreakdown && (
            <div className="flex items-start gap-3 rounded-lg border border-meristem-grey-150 bg-meristem-grey-50 p-3.5 dark:border-dark-300 dark:bg-dark-600">
              <span className="mt-0.5 text-lg">🎯</span>
              <p className="text-xs leading-relaxed text-meristem-grey-500 dark:text-meristem-grey-300">
                To reach your target of{" "}
                <span className="font-semibold text-meristem-grey-700 dark:text-white">
                  ₦ {formatCurrency(savingsBreakdown.total)}
                </span>{" "}
                you will save{" "}
                <span className="font-semibold text-meristem-grey-700 dark:text-white">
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
            className="w-full rounded-xl bg-meristem-grey-900 py-3.5 text-sm font-normal text-white transition-colors hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-100 dark:text-dark-800 dark:hover:bg-dark-200"
          >
            Preview Savings Plan
          </button>
        </SideDialogFooter>
      </SideDialogContent>
    </SideDialog>
  );
}
