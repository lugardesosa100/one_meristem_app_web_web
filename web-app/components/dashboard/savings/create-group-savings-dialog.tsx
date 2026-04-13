"use client";

import { useState, useRef } from "react";
import { CalendarDays, ChevronDown, X, Upload } from "lucide-react";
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
import { Dialog, DialogContent } from "@/components/ui/dialog";
import * as DialogPrimitive from "@radix-ui/react-dialog";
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
import { CautionIcon } from "@/components/svgs";
import { PreviewSavings } from "./preview-savings";
import { SuccessView } from "@/components/dashboard/success-view";
import type { GroupSavingsPlan } from "@/data/group-savings-mock-data";

/* ── Constants ── */

const CATEGORIES = [
  { id: "travel", name: "Travel", emoji: "✈️" },
  { id: "car", name: "Car", emoji: "🚗" },
  { id: "house", name: "House", emoji: "🏠" },
  { id: "wedding", name: "Wedding", emoji: "💒" },
  { id: "birthday", name: "Birthday", emoji: "🎂" },
  { id: "emergency", name: "Emergency", emoji: "💼" },
  { id: "business", name: "Business", emoji: "💰" },
  { id: "gadgets", name: "Gadgets", emoji: "💻" },
  { id: "vacation", name: "Vacation", emoji: "🏖️" },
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

const INVITE_OPTIONS = [
  { id: "admin-only", name: "Only Admin" },
  { id: "all-members", name: "All Members" },
];

const COLLECT_FUNDS_OPTIONS = [
  { id: "admin-only", name: "Only Admin" },
  { id: "all-members", name: "All Members" },
  { id: "majority-vote", name: "Majority Vote" },
];

type Frequency = "Daily" | "Weekly" | "Monthly";
const FREQUENCIES: Frequency[] = ["Daily", "Weekly", "Monthly"];

/* ── Props ── */

interface CreateGroupSavingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editPlan?: GroupSavingsPlan | null;
}

/* ── Component ── */

export function CreateGroupSavingsDialog({
  open,
  onOpenChange,
  editPlan,
}: CreateGroupSavingsDialogProps) {
  const isEditMode = !!editPlan;

  const initialCategory = editPlan
    ? CATEGORIES.find((c) =>
        editPlan.name.toLowerCase().includes(c.name.toLowerCase()),
      )?.id ?? ""
    : "";

  const [category, setCategory] = useState(initialCategory);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [targetAmount, setTargetAmount] = useState(
    editPlan ? String(editPlan.targetAmount) : "",
  );
  const [frequency, setFrequency] = useState<Frequency>(
    editPlan ? (editPlan.frequency as Frequency) : "Monthly",
  );
  const [dayOfWeek, setDayOfWeek] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [weeklyContribution, setWeeklyContribution] = useState(
    editPlan ? String(editPlan.contributionAmount) : "",
  );
  const [inviteOption, setInviteOption] = useState("");
  const [collectFundsOption, setCollectFundsOption] = useState("");
  const [fundingMethod, setFundingMethod] = useState("");
  const [idFile, setIdFile] = useState<File | null>(null);
  const [agreementChecked, setAgreementChecked] = useState(false);
  const [phase, setPhase] = useState<"form" | "preview" | "success">("form");
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    const sanitized =
      parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : raw;
    setTargetAmount(sanitized);
  };

  const handleContributionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9.]/g, "");
    const parts = raw.split(".");
    const sanitized =
      parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : raw;
    setWeeklyContribution(sanitized);
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) setIdFile(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setIdFile(file);
  };

  return (
    <>
      <SideDialog
        open={open}
        onOpenChange={(v) => {
          if (!v) setPhase("form");
          onOpenChange(v);
        }}
      >
        <SideDialogContent className="sm:max-w-[484px]">
          {phase === "form" ? (
            <>
              <SideDialogHeader>
                <SideDialogTitle>
                  {isEditMode ? "Edit Group Savings" : "Create Group Savings"}
                </SideDialogTitle>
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
                          const cat = CATEGORIES.find(
                            (c) => c.id === category,
                          );
                          return cat
                            ? `${cat.emoji}  ${cat.name}`
                            : "Select a Category";
                        })()
                      : "Select a Category"}
                    <ChevronDown className="h-4 w-4 text-meristem-grey-400" />
                  </button>
                </div>

                {/* Savings Description */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
                    Savings Description (Optional)
                  </Label>
                  <Input
                    type="text"
                    placeholder="Write a brief description about this goal"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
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
                    value={
                      targetAmount ? formatWithCommas(targetAmount) : ""
                    }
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
                            : "text-meristem-grey-500 hover:text-meristem-grey-700 dark:text-meristem-grey-300 dark:hover:text-dark-100",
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
                    className="h-12 data-[size=default]:h-12"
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
                    className="h-12 data-[size=default]:h-12"
                  />
                </div>

                {/* Start Date & End Date side by side */}
                <div className="grid grid-cols-2 gap-3">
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
                          {startDate
                            ? format(startDate, "dd/MM/yyyy")
                            : "Select Start Date"}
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
                              : "text-meristem-grey-300 dark:text-meristem-grey-300",
                          )}
                        >
                          {endDate
                            ? format(endDate, "dd/MM/yyyy")
                            : "Select End Date"}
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
                </div>

                {/* Weekly Contribution */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
                    {frequency} Contribution
                  </Label>
                  <Input
                    type="text"
                    inputMode="decimal"
                    placeholder="₦ 200,000"
                    value={
                      weeklyContribution
                        ? `₦ ${formatWithCommas(weeklyContribution)}`
                        : ""
                    }
                    onChange={handleContributionChange}
                    className="h-12"
                  />
                </div>

                {/* Who can invite New Members */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-normal text-meristem-grey-425 dark:text-meristem-grey-300">
                    Who can invite New Members?
                  </Label>
                  <FormSelect
                    value={inviteOption}
                    onValueChange={setInviteOption}
                    options={INVITE_OPTIONS}
                    placeholder="Select an Option"
                    className="h-12 data-[size=default]:h-12"
                  />
                </div>

                {/* Who collects Funds */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-normal text-meristem-grey-425 dark:text-meristem-grey-300">
                    Who collects Funds?
                  </Label>
                  <FormSelect
                    value={collectFundsOption}
                    onValueChange={setCollectFundsOption}
                    options={COLLECT_FUNDS_OPTIONS}
                    placeholder="Select an Option"
                    className="h-12 data-[size=default]:h-12"
                  />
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

                {/* Picture of Selected Means of ID */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-normal text-meristem-grey-400 dark:text-meristem-grey-300">
                    Picture of Selected Means of ID*
                  </Label>
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleFileDrop}
                    className="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed border-meristem-grey-175 bg-neutral-50 px-4 py-6 text-center transition-colors hover:border-meristem-grey-300 dark:border-dark-500 dark:bg-dark-650 dark:hover:border-dark-400"
                  >
                    <Upload className="size-8 text-meristem-grey-300 dark:text-meristem-grey-500" />
                    {idFile ? (
                      <p className="text-xs font-normal text-meristem-grey-650 dark:text-dark-100">
                        {idFile.name}
                      </p>
                    ) : (
                      <p className="text-xs font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                        Drag your file(s) to start uploading
                      </p>
                    )}
                    <span className="text-xs text-meristem-grey-300">OR</span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-lg border border-msbl-green-75 px-4 py-1.5 text-xs font-normal text-msbl-green-75 transition-colors hover:bg-mwml-purple-50 dark:border-dark-100 dark:text-dark-100 dark:hover:bg-dark-600"
                    >
                      Browse files
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,.svg,.pdf"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <p className="text-[10px] font-light text-meristem-grey-300 dark:text-meristem-grey-500">
                      Only .jpg, .png, .svg, and .pdf files are supported (5MB Max)
                    </p>
                  </div>
                </div>

                {/* Agreement toggle */}
                <div className="flex items-start gap-3 border border-neutral-350 rounded-lg bg-meristem-grey-75 p-3.5 dark:bg-meristem-grey-350/10">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={agreementChecked}
                    onClick={() => setAgreementChecked((v) => !v)}
                    className={cn(
                      "mt-0.5 flex h-6 w-11 shrink-0 items-center rounded-full px-0.5 transition-colors",
                      agreementChecked
                        ? "bg-mwml-purple-850 dark:bg-dark-100"
                        : "bg-meristem-grey-175 dark:bg-dark-500",
                    )}
                  >
                    <span
                      className={cn(
                        "size-5 rounded-full bg-white shadow transition-transform dark:bg-dark-800",
                        agreementChecked ? "translate-x-5" : "translate-x-0",
                      )}
                    />
                  </button>
                  <p className="text-xs font-light leading-relaxed text-meristem-grey-425 dark:text-meristem-grey-300">
                    I agree that any accrued interest will be forfeited if I do not reach the target amount of{" "}
                    <span className="font-medium text-meristem-grey-650 dark:text-white">
                      ₦{targetAmount ? formatWithCommas(targetAmount) : "0"}
                    </span>{" "}
                    by the scheduled withdrawal date
                  </p>
                </div>

                {/* Warning banner */}
                <div className="flex items-start gap-3 rounded-xl  bg-mwml-purple-50 p-4 dark:border-yellow-800 dark:bg-yellow-950/50">
                  <CautionIcon className="size-5 shrink-0 text-mwml-purple" />
                  <p className="text-xs font-light leading-relaxed text-meristem-grey-425 dark:text-meristem-grey-300">
                    If you withdraw before the set date, you will forfeit all
                    accrued interest and a 1% payment processing fee will apply
                  </p>
                </div>
              </SideDialogBody>

              <SideDialogFooter>
                <button
                  type="button"
                  onClick={() => setPhase("preview")}
                  className="w-full rounded-xl bg-meristem-grey-900 py-3.5 text-sm font-normal text-white transition-colors hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-100 dark:text-dark-800 dark:hover:bg-dark-200"
                >
                  Preview Savings Plan
                </button>
              </SideDialogFooter>
            </>
          ) : phase === "preview" ? (
            <PreviewSavings
              title="Preview Savings Plan"
              icon={CATEGORIES.find((c) => c.id === category)?.emoji}
              planName={
                description ||
                `${CATEGORIES.find((c) => c.id === category)?.name ?? "Group"} Savings`
              }
              rows={[
                {
                  label: "Target Amount",
                  value: targetAmount
                    ? `₦ ${formatCurrency(parseFloat(targetAmount.replace(/,/g, "")))}`
                    : "—",
                },
                {
                  label: "Start Date",
                  value: startDate
                    ? format(startDate, "do MMMM, yyyy")
                    : "—",
                },
                {
                  label: "Maturity Date",
                  value: endDate
                    ? format(endDate, "do MMMM, yyyy")
                    : "—",
                },
                {
                  label: "Frequency",
                  value: weeklyContribution
                    ? `${frequency} (₦ ${formatCurrency(parseFloat(weeklyContribution.replace(/,/g, "")))})`
                    : frequency,
                },
                { label: "Interest", value: "12% P.A" },
                {
                  label: "Funding Method",
                  value:
                    FUNDING_METHODS.find((m) => m.id === fundingMethod)
                      ?.name ?? (fundingMethod || "—"),
                },
                {
                  label: "Who can invite?",
                  value:
                    INVITE_OPTIONS.find((o) => o.id === inviteOption)
                      ?.name ?? "—",
                },
                {
                  label: "Who collects Funds?",
                  value:
                    COLLECT_FUNDS_OPTIONS.find((o) => o.id === collectFundsOption)
                      ?.name ?? "—",
                },
              ]}
              confirmLabel={
                isEditMode ? "Update Savings Plan" : "Confirm Savings"
              }
              onConfirm={() => {
                // TODO: call create/update API, then on success:
                setPhase("success");
              }}
            />
          ) : (
            <>
              <SideDialogHeader showBack={false} showClose={true}>
                <span className="sr-only">
                  Group Goal Created Successfully
                </span>
              </SideDialogHeader>
              <SuccessView
                title={
                  isEditMode
                    ? "Group Plan Updated!"
                    : "Group Goal Created Successfully!"
                }
                description={
                  isEditMode
                    ? "Your group savings plan has been updated. Keep contributing towards your goal!"
                    : "Your group savings journey has begun. Share the invite link with members to start contributing together!"
                }
                actions={[
                  {
                    label: "Go to Dashboard",
                    variant: "primary",
                    onClick: () => {
                      setPhase("form");
                      onOpenChange(false);
                    },
                  },
                  {
                    label: "Invite Members",
                    variant: "secondary",
                    onClick: () => {
                      setPhase("form");
                      onOpenChange(false);
                      // TODO: open invite flow
                    },
                  },
                ]}
              />
            </>
          )}
        </SideDialogContent>
      </SideDialog>

      {/* Category Modal */}
      <Dialog open={categoryModalOpen} onOpenChange={setCategoryModalOpen}>
        <DialogContent
          showCloseButton={false}
          className="gap-0 rounded-2xl border-0 px-6 pb-8 pt-6 sm:max-w-[420px]"
        >
          <div className="flex items-center justify-between">
            <DialogPrimitive.Title className="font-sans text-lg font-medium text-meristem-grey-650 dark:text-dark-100">
              Savings Category
            </DialogPrimitive.Title>
            <DialogPrimitive.Close className="flex size-8 items-center justify-center rounded-full text-meristem-grey-425 transition-colors hover:bg-meristem-grey-75 hover:text-meristem-grey-650 dark:text-dark-200 dark:hover:bg-dark-600 dark:hover:text-dark-100">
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
