"use client";

import {
  useCallback,
  useMemo,
  useState,
  type ChangeEvent,
} from "react";
import { ArrowLeft, CalendarIcon, Loader2, X } from "lucide-react";
import { motion } from "motion/react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { FormSelect } from "@/components/ui/form-select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { successCheckBackgroundSpinTransition } from "@/components/dashboard/animation-variants";
import { useMyInvestments } from "@/hooks/use-wealth";
import { useIsMobile } from "@/hooks/use-mobile";
import { CautionIcon } from "../svgs";

/* ── Constants ── */

const FREQUENCY_OPTIONS = [
  { id: "daily", name: "Daily" },
  { id: "weekly", name: "Weekly" },
  { id: "monthly", name: "Monthly" },
];

const FUNDING_METHODS = [
  { id: "direct-debit", name: "Direct Debit" },
  { id: "wallet", name: "Wallet" },
];

const AMOUNT_PRESETS = [10_000, 50_000, 100_000, 250_000, 500_000, 1_000_000] as const;

/* ── Helpers ── */

function digitsOnly(s: string): string {
  return s.replace(/\D/g, "");
}

function formatAmountDisplay(digits: string): string {
  if (!digits) return "";
  const n = parseInt(digits, 10);
  if (!Number.isFinite(n) || n === 0) return digits === "" ? "" : "0";
  return n.toLocaleString("en-US");
}

function formatMoney(n: number): string {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/* ── Types ── */

type Phase = "setup" | "amount" | "direct-debit" | "success";

interface AutoInvestFormData {
  fundName: string;
  frequency: string;
  fundingMethod: string;
  startDate: Date | undefined;
  endDate: Date | undefined;
}

interface MwmlAutoInvestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/* ── Component ── */

export function MwmlAutoInvestDialog({
  open,
  onOpenChange,
}: MwmlAutoInvestDialogProps) {
  const isMobile = useIsMobile();

  /* ── State ── */
  const [phase, setPhase] = useState<Phase>("setup");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [directDebitOpen, setDirectDebitOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Setup form
  const [form, setForm] = useState<AutoInvestFormData>({
    fundName: "",
    frequency: "",
    fundingMethod: "",
    startDate: undefined,
    endDate: undefined,
  });

  // Amount
  const [amountDigits, setAmountDigits] = useState("");

  // Direct Debit
  const [bankAccount, setBankAccount] = useState("");
  const [accountNumber, setAccountNumber] = useState("");

  /* ── Derived ── */
  const { data: investmentsResponse, isLoading: investmentsLoading } = useMyInvestments();

  const fundOptions = useMemo(() => {
    if (!investmentsResponse?.data) return [];
    // Count how many times each name appears
    const nameCounts = new Map<string, number>();
    for (const item of investmentsResponse.data) {
      const name = item.productDescription ?? item.name ?? "";
      if (name) nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);
    }
    // Track occurrence index per name for disambiguation
    const nameIndex = new Map<string, number>();
    return investmentsResponse.data
      .filter((item) => (item.productDescription ?? item.name ?? "") !== "")
      .map((item) => {
        const baseName = item.productDescription ?? item.name ?? "";
        const count = nameCounts.get(baseName) ?? 1;
        let displayName = baseName;
        if (count > 1) {
          const idx = (nameIndex.get(baseName) ?? 0) + 1;
          nameIndex.set(baseName, idx);
          displayName = `${baseName} (${idx})`;
        }
        return { id: item.placementId, name: displayName };
      });
  }, [investmentsResponse]);

  const amountNumber = useMemo(() => {
    const n = parseInt(amountDigits || "0", 10);
    return Number.isFinite(n) ? n : 0;
  }, [amountDigits]);

  const displayAmount = useMemo(() => {
    if (amountDigits === "") return "";
    return formatAmountDisplay(amountDigits);
  }, [amountDigits]);

  const setupValid =
    form.fundName !== "" &&
    form.frequency !== "" &&
    form.fundingMethod !== "" &&
    form.startDate !== undefined &&
    form.endDate !== undefined;

  const amountValid = amountNumber > 0;
  const directDebitValid = bankAccount !== "" && accountNumber.length >= 10;

  /* ── Handlers ── */

  const resetAll = useCallback(() => {
    setPhase("setup");
    setForm({
      fundName: "",
      frequency: "",
      fundingMethod: "",
      startDate: undefined,
      endDate: undefined,
    });
    setAmountDigits("");
    setBankAccount("");
    setAccountNumber("");
    setIsSubmitting(false);
  }, []);

  // Close the setup (initial dialog or sheet)
  const handleClose = useCallback(() => {
    onOpenChange(false);
    setSheetOpen(false);
    resetAll();
  }, [onOpenChange, resetAll]);

  // Setup form → Enter amount
  const handleSetupContinue = useCallback(() => {
    if (!setupValid) return;
    setPhase("amount");
  }, [setupValid]);

  // Enter Amount → Preview (open direct debit dialog)
  const handleAmountContinue = useCallback(() => {
    if (!amountValid) return;
    if (form.fundingMethod === "direct-debit") {
      setDirectDebitOpen(true);
    } else {
      // Wallet flow: skip direct debit, go right to confirm
      setIsSubmitting(true);
      // Mock API call
      setTimeout(() => {
        setIsSubmitting(false);
        setPhase("success");
      }, 1500);
    }
  }, [amountValid, form.fundingMethod]);

  // Back from amount → setup
  const handleAmountBack = useCallback(() => {
    setPhase("setup");
  }, []);

  // Back from setup → close
  const handleSetupBack = useCallback(() => {
    handleClose();
  }, [handleClose]);

  // Confirm direct debit
  const handleDirectDebitConfirm = useCallback(() => {
    if (!directDebitValid) return;
    setIsSubmitting(true);
    // Mock API call
    setTimeout(() => {
      setIsSubmitting(false);
      setDirectDebitOpen(false);
      setPhase("success");
    }, 1500);
  }, [directDebitValid]);

  // Success okay
  const handleSuccessOkay = useCallback(() => {
    handleClose();
  }, [handleClose]);

  // Opening the flow
  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (next) {
        setPhase("setup");
        if (!isMobile) {
          setSheetOpen(true);
        }
      } else {
        handleClose();
      }
      onOpenChange(next);
    },
    [isMobile, onOpenChange, handleClose],
  );

  const onAmountChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const d = digitsOnly(e.target.value);
      if (d === "") {
        setAmountDigits("");
        return;
      }
      setAmountDigits(String(parseInt(d, 10)));
    },
    [],
  );

  /* ── Shared content renderers ── */

  const renderSetupForm = (titleComponent: "dialog" | "sheet") => {
    const TitleComp = titleComponent === "dialog" ? DialogTitle : SheetTitle;
    return (
      <div className="flex h-full min-h-0 flex-col">
        <div className={cn(
          "min-h-0 flex-1 overflow-y-auto",
          titleComponent === "dialog"
            ? "px-8 pb-8 pt-8"
            : "px-6 pb-4 pt-[92px]",
        )}>
          {/* Back button */}
          <button
            type="button"
            onClick={handleSetupBack}
            className={cn(
              "flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
              "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
              titleComponent === "sheet" && "absolute left-5 top-5 z-20",
            )}
            aria-label="Back"
          >
            <ArrowLeft className="size-5 text-meristem-grey-650 dark:text-dark-100" />
          </button>

          <TitleComp asChild>
            <h2
              className={cn(
                "font-sans text-xl font-medium text-meristem-grey-650",
                "md:text-2xl dark:text-dark-100",
                titleComponent === "dialog" ? "mt-8" : "mt-0",
              )}
            >
              Setup AutoInvest
            </h2>
          </TitleComp>

          {/* Fund Name */}
          <div className="mt-6">
            <label className="font-sans text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
              Fund Name<span className="text-red-500">*</span>
            </label>
            <div className="mt-2">
              <FormSelect
                value={form.fundName}
                onValueChange={(v) =>
                  setForm((prev) => ({ ...prev, fundName: v }))
                }
                options={fundOptions}
                placeholder="Select Fund Name"
                isLoading={investmentsLoading}
                className="h-12 w-full"
              />
            </div>
          </div>

          {/* Investment Frequency */}
          <div className="mt-5">
            <label className="font-sans text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
              Investment Frequency<span className="text-red-500">*</span>
            </label>
            <div className="mt-2">
              <FormSelect
                value={form.frequency}
                onValueChange={(v) =>
                  setForm((prev) => ({ ...prev, frequency: v }))
                }
                options={FREQUENCY_OPTIONS}
                placeholder="How often do you want to invest?"
                className="h-12 w-full"
              />
            </div>
          </div>

          {/* Funding Method */}
          <div className="mt-5">
            <label className="font-sans text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
              Funding Method<span className="text-red-500">*</span>
            </label>
            <div className="mt-2">
              <FormSelect
                value={form.fundingMethod}
                onValueChange={(v) =>
                  setForm((prev) => ({ ...prev, fundingMethod: v }))
                }
                options={FUNDING_METHODS}
                placeholder="Select Method"
                className="h-12 w-full"
              />
            </div>
          </div>

          {/* Start Date & End Date */}
          <div className={cn("mt-5 grid gap-4", isMobile ? "grid-cols-1" : "grid-cols-2")}>
            {/* Start Date */}
            <div>
              <label className="font-sans text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
                Start Date<span className="text-red-500">*</span>
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "mt-2 h-12 w-full justify-between rounded-xl border-neutral-350 bg-transparent px-4 font-normal dark:border-dark-300 dark:bg-transparent",
                      !form.startDate && "text-meristem-grey-400",
                    )}
                  >
                    {form.startDate ? (
                      format(form.startDate, "MMM d, yyyy")
                    ) : (
                      <span className="text-meristem-grey-400 dark:text-meristem-grey-500">
                        Select Start Date
                      </span>
                    )}
                    <CalendarIcon className="size-5 text-meristem-grey-400 dark:text-meristem-grey-500" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-auto rounded-xl border-meristem-grey-150 p-0 dark:border-dark-300 dark:bg-dark-500"
                  align="start"
                >
                  <Calendar
                    mode="single"
                    selected={form.startDate}
                    onSelect={(date) =>
                      setForm((prev) => ({ ...prev, startDate: date }))
                    }
                    disabled={(date) => date < new Date()}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* End Date */}
            <div>
              <label className="font-sans text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
                End Date<span className="text-red-500">*</span>
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "mt-2 h-12 w-full justify-between rounded-xl border-neutral-350 bg-transparent px-4 font-normal dark:border-dark-300 dark:bg-transparent",
                      !form.endDate && "text-meristem-grey-400",
                    )}
                  >
                    {form.endDate ? (
                      format(form.endDate, "MMM d, yyyy")
                    ) : (
                      <span className="text-meristem-grey-400 dark:text-meristem-grey-500">
                        Select End Date
                      </span>
                    )}
                    <CalendarIcon className="size-5 text-meristem-grey-400 dark:text-meristem-grey-500" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-auto rounded-xl border-meristem-grey-150 p-0 dark:border-dark-300 dark:bg-dark-500"
                  align="start"
                >
                  <Calendar
                    mode="single"
                    selected={form.endDate}
                    onSelect={(date) =>
                      setForm((prev) => ({ ...prev, endDate: date }))
                    }
                    disabled={(date) =>
                      date < new Date() ||
                      (form.startDate ? date <= form.startDate : false)
                    }
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Info banner */}
          <div
            className={cn(
              "mt-6 flex items-start gap-3 rounded-xl bg-mwml-purple-50 px-4 py-4",
              "dark:bg-dark-550",
            )}
          >
            <div className="mt-0.5 shrink-0">
             <CautionIcon className="size-5 text-mwml-purple dark:text-mwml-purple-900" />
            </div>
            <p className="font-sans text-xs font-light leading-relaxed text-meristem-grey-425 dark:text-dark-200">
              You can pause or cancel your auto-invest plan anytime without any
              fees or penalties.
            </p>
          </div>
        </div>

        {/* Enter Amount button */}
        <div className={cn(
          "shrink-0",
          titleComponent === "dialog" ? "px-8 pb-8 pt-2" : "px-6 pb-10 pt-2",
        )}>
          <button
            type="button"
            onClick={handleSetupContinue}
            disabled={!setupValid}
            className={cn(
              "flex h-[52px] w-full items-center justify-center rounded-xl font-sans text-sm font-semibold text-white transition-colors",
              "bg-dark-750 hover:bg-meristem-grey-900 disabled:cursor-not-allowed disabled:opacity-50",
              "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
            )}
          >
            Enter Amount
          </button>
        </div>
      </div>
    );
  };

  const renderAmountStep = (titleComponent: "dialog" | "sheet") => {
    const TitleComp = titleComponent === "dialog" ? DialogTitle : SheetTitle;
    return (
      <div className="flex h-full min-h-0 flex-col">
        <div className={cn(
          "min-h-0 flex-1 overflow-y-auto",
          titleComponent === "dialog"
            ? "px-8 pb-8 pt-8"
            : "px-6 pb-4 pt-[92px]",
        )}>
          {/* Back button */}
          <button
            type="button"
            onClick={handleAmountBack}
            className={cn(
              "flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
              "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
              titleComponent === "sheet" && "absolute left-5 top-5 z-20",
            )}
            aria-label="Back"
          >
            <ArrowLeft className="size-5 text-meristem-grey-650 dark:text-dark-100" />
          </button>

          <TitleComp asChild>
            <h2
              className={cn(
                "font-sans text-xl font-medium text-meristem-grey-650",
                "md:text-2xl dark:text-dark-100",
                titleComponent === "dialog" ? "mt-8" : "mt-0",
              )}
            >
              Enter Amount
            </h2>
          </TitleComp>

          {/* Amount input */}
          <div className="mt-10 flex flex-col items-center">
            <label className="sr-only" htmlFor="mwml-autoinvest-amount">
              Auto-invest amount
            </label>
            <div className="relative w-full text-center">
              <input
                id="mwml-autoinvest-amount"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={displayAmount}
                onChange={onAmountChange}
                placeholder="0"
                className={cn(
                  "w-full border-0 bg-transparent text-center font-sans text-4xl font-light tracking-tight",
                  "text-meristem-grey-650 placeholder:font-light placeholder:text-meristem-grey-300",
                  "caret-meristem-grey-900 outline-none focus:ring-0 md:text-5xl",
                  "dark:text-dark-100 dark:caret-dark-100 dark:placeholder:text-dark-400",
                )}
              />
            </div>
          </div>

          {/* Preset amounts */}
          <div className="mt-10 grid grid-cols-3 gap-2">
            {AMOUNT_PRESETS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setAmountDigits(String(amt))}
                className={cn(
                  "h-9 rounded-lg bg-meristem-grey-75 font-sans text-xs font-medium text-meristem-grey-650 md:h-10",
                  "transition-colors hover:bg-meristem-grey-120 dark:bg-dark-550 dark:text-dark-100 dark:hover:bg-dark-500",
                  amountNumber === amt &&
                    "bg-meristem-grey-150 ring-2 ring-meristem-grey-300 dark:bg-dark-500 dark:ring-dark-400",
                )}
              >
                {amt.toLocaleString("en-US")}
              </button>
            ))}
          </div>
        </div>

        {/* Preview Auto-invest button */}
        <div className={cn(
          "shrink-0",
          titleComponent === "dialog" ? "px-8 pb-8 pt-2" : "px-6 pb-10 pt-2",
        )}>
          <button
            type="button"
            onClick={handleAmountContinue}
            disabled={!amountValid}
            className={cn(
              "flex h-[52px] w-full items-center justify-center rounded-xl font-sans text-sm font-semibold text-white transition-colors",
              "bg-dark-750 hover:bg-meristem-grey-900 disabled:cursor-not-allowed disabled:opacity-50",
              "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
            )}
          >
            Preview Auto-invest
          </button>
        </div>
      </div>
    );
  };

  const renderSuccess = (titleComponent: "dialog" | "sheet") => {
    const TitleComp = titleComponent === "dialog" ? DialogTitle : SheetTitle;
    return (
      <>
        <TitleComp className="sr-only">Auto-invest set up successfully</TitleComp>
        <div className="flex h-full min-h-0 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div
              className={cn(
                "relative flex min-h-full flex-col items-center justify-center px-6 pb-6 pt-14 text-center",
              )}
            >
              {/* Close button */}
              <button
                type="button"
                onClick={handleSuccessOkay}
                className={cn(
                  "absolute left-6 top-6 flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
                  "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
                )}
                aria-label="Close"
              >
                <X className="size-5 text-meristem-grey-650 dark:text-dark-100" />
              </button>

              <div className="relative size-[240px] shrink-0">
                <motion.div
                  className="absolute inset-0 flex items-center justify-center"
                  animate={{ rotate: 360 }}
                  transition={successCheckBackgroundSpinTransition}
                >
                  <img
                    src="/svgs/success-check-background.svg"
                    alt=""
                    className="size-[240px] max-w-none object-contain"
                  />
                </motion.div>
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <img
                    src="/svgs/success-checkmark.svg"
                    alt=""
                    className="relative z-10 size-[112px] object-contain"
                  />
                </div>
              </div>

              <h3 className="mt-5 font-sans text-2xl font-medium leading-none text-meristem-grey-650 dark:text-dark-100">
                Success
              </h3>
              <p className="mt-2 max-w-sm font-sans text-base font-light leading-relaxed text-meristem-grey-425 dark:text-dark-200">
                Your payment of{" "}
                <span className="font-normal text-meristem-grey-650 dark:text-dark-100">
                  ₦{formatMoney(amountNumber)}
                </span>{" "}
                was successful and will be reflected in your wallet shortly
              </p>
            </div>
          </div>
          <div className={cn("shrink-0 px-6 pb-10 pt-2")}>
            <button
              type="button"
              onClick={handleSuccessOkay}
              className={cn(
                "h-[52px] w-full rounded-xl font-sans text-sm font-semibold text-white",
                "bg-dark-750 transition-colors hover:bg-meristem-grey-900",
                "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
              )}
            >
              Okay
            </button>
          </div>
        </div>
      </>
    );
  };

  /* ── Render ── */

  // Determine which content to show in the main container
  const renderMainContent = (mode: "dialog" | "sheet") => {
    switch (phase) {
      case "setup":
        return renderSetupForm(mode);
      case "amount":
        return renderAmountStep(mode);
      case "success":
        return renderSuccess(mode);
      default:
        return renderSetupForm(mode);
    }
  };

  return (
    <>
      {/* ─── MOBILE: centered dialog for setup / amount / success ─── */}
      {isMobile ? (
        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogContent
            showCloseButton={false}
            className={cn(
              "flex! flex-col! gap-0 border-meristem-grey-150 bg-white p-0 shadow-xl sm:rounded-3xl",
              "dark:border-dark-500 dark:bg-dark-800",
              "h-fit max-h-[calc(100dvh-32px)] w-[min(558px,calc(100vw-32px))] max-w-[min(558px,calc(100vw-32px))] overflow-hidden sm:max-w-[min(558px,calc(100vw-32px))]",
              "translate-x-[-50%] translate-y-[-50%] data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
            )}
            aria-describedby={undefined}
          >
            {renderMainContent("dialog")}
          </DialogContent>
        </Dialog>
      ) : (
        /* ─── DESKTOP: side sheet for setup / amount / success ─── */
        <Sheet
          open={open || sheetOpen}
          onOpenChange={(next) => {
            if (!next) handleClose();
            else handleOpenChange(true);
          }}
        >
          <SheetContent
            side="right"
            showCloseButton={false}
            className={cn(
              "gap-0 p-0 shadow-lg",
              "rounded-tl-[32px] border-meristem-grey-150 bg-white dark:border-dark-300 dark:bg-dark-800",
              "h-full w-[min(100vw,484px)]! max-w-[min(100vw,484px)]! sm:max-w-[min(100vw,484px)]! lg:w-[484px]! lg:min-w-[484px]! lg:max-w-[484px]!",
            )}
            aria-describedby={undefined}
          >
            {/* Close button */}
            <button
              type="button"
              onClick={handleClose}
              className={cn(
                "absolute right-5 top-5 z-20 flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
                "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
              )}
              aria-label="Close"
            >
              <X className="size-5 text-meristem-grey-650 dark:text-dark-100" />
            </button>

            {renderMainContent("sheet")}
          </SheetContent>
        </Sheet>
      )}

      {/* ─── DIRECT DEBIT — always centered dialog ─── */}
      <Dialog
        open={directDebitOpen}
        onOpenChange={(next) => {
          if (!next) setDirectDebitOpen(false);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className={cn(
            "flex! flex-col! gap-0 border-meristem-grey-150 bg-white p-0 shadow-xl sm:rounded-3xl",
            "dark:border-dark-500 dark:bg-dark-800",
            "h-fit max-h-[calc(100dvh-32px)] w-[min(558px,calc(100vw-32px))] max-w-[min(558px,calc(100vw-32px))] overflow-hidden sm:max-w-[min(558px,calc(100vw-32px))]",
            "translate-x-[-50%] translate-y-[-50%] data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
          )}
          aria-describedby={undefined}
        >
          <div className="max-h-[calc(100dvh-32px)] overflow-y-auto overscroll-contain px-8 pb-8 pt-8">
            {/* Close button */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDirectDebitOpen(false)}
                className={cn(
                  "flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
                  "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
                )}
                aria-label="Close"
              >
                <X className="size-5 text-meristem-grey-650 dark:text-dark-100" />
              </button>
            </div>

            <DialogTitle asChild>
              <h2
                className={cn(
                  "mt-4 font-sans text-xl font-medium text-meristem-grey-650",
                  "md:text-2xl dark:text-dark-100",
                )}
              >
                Setup Direct Debit
              </h2>
            </DialogTitle>

            {/* Bank Account */}
            <div className="mt-6">
              <label className="font-sans text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
                Bank Account<span className="text-red-500">*</span>
              </label>
              <div className="mt-2">
                <FormSelect
                  value={bankAccount}
                  onValueChange={setBankAccount}
                  options={[
                    { id: "gtbank", name: "GTBank" },
                    { id: "access", name: "Access Bank" },
                    { id: "first-bank", name: "First Bank" },
                    { id: "uba", name: "UBA" },
                    { id: "zenith", name: "Zenith Bank" },
                  ]}
                  placeholder="Select bank account"
                  className="h-12 w-full"
                />
              </div>
            </div>

            {/* Account Number */}
            <div className="mt-5">
              <label className="font-sans text-sm font-normal text-meristem-grey-650 dark:text-dark-100">
                Account Number<span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={accountNumber}
                onChange={(e) => {
                  const d = digitsOnly(e.target.value);
                  if (d.length <= 10) setAccountNumber(d);
                }}
                placeholder="Enter Account Number"
                className={cn(
                  "mt-2 h-12 w-full rounded-lg border border-meristem-grey-200 bg-white px-4 font-sans text-sm outline-none transition-colors",
                  "focus:border-meristem-grey-650 dark:border-dark-400 dark:bg-dark-600 dark:text-dark-100 dark:focus:border-dark-200",
                  "placeholder:text-meristem-grey-350 dark:placeholder:text-dark-300",
                )}
              />
            </div>

            {/* Confirm button */}
            <button
              type="button"
              onClick={handleDirectDebitConfirm}
              disabled={!directDebitValid || isSubmitting}
              className={cn(
                "mt-10 flex h-[52px] w-full items-center justify-center rounded-xl font-sans text-sm font-semibold text-white transition-colors",
                "bg-dark-750 hover:bg-meristem-grey-900 disabled:cursor-not-allowed disabled:opacity-50",
                "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
              )}
            >
              {isSubmitting ? (
                <Loader2 className="size-5 animate-spin" />
              ) : (
                "Confirm Auto-invest"
              )}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
