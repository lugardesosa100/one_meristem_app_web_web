"use client";

import { useCallback, useMemo, useState, type ChangeEvent } from "react";
import { ArrowLeft, Info, Minus, Plus } from "lucide-react";
import { DialogTitle } from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const REINVEST_PRESETS = [10, 25, 50, 100] as const;

function formatAmountInputDigits(digits: string): string {
  if (!digits) return "";
  const n = parseInt(digits, 10);
  if (!Number.isFinite(n) || n === 0) return digits === "" ? "" : "0";
  return n.toLocaleString("en-US");
}

function digitsOnly(s: string): string {
  return s.replace(/\D/g, "");
}

function clampPct(n: number): number {
  return Math.min(100, Math.max(0, n));
}

export interface MwmlProductAmountStepProps {
  onBack: () => void;
  fundTitle: string;
  minimumAmount: number;
  /** NAV per unit; units shown = amount ÷ navPerUnit */
  navPerUnit: number;
  walletBalance: number;
  currencySymbol?: string;
  /** Available tenor options in days; if provided, shows a tenor selector */
  tenorOptions?: number[];
  /** Show the reinvest dividend toggle and reinvestment percentage controls */
  showReinvestOptions?: boolean;
  onContinue: (amount: number, reinvestmentPercent: number, reinvestEnabled: boolean, tenorDays?: number) => void;
}

export function MwmlProductAmountStep({
  onBack,
  fundTitle,
  minimumAmount,
  navPerUnit,
  walletBalance,
  currencySymbol = "₦",
  tenorOptions,
  showReinvestOptions = false,
  onContinue,
}: MwmlProductAmountStepProps) {
  const [amountDigits, setAmountDigits] = useState("");
  const [reinvestEnabled, setReinvestEnabled] = useState(true);
  const [pctInput, setPctInput] = useState("100");
  const [selectedTenor, setSelectedTenor] = useState<number | null>(
    tenorOptions?.length ? tenorOptions[0] : null,
  );

  const amountNumber = useMemo(() => {
    const n = parseInt(amountDigits || "0", 10);
    return Number.isFinite(n) ? n : 0;
  }, [amountDigits]);

  const displayAmount = useMemo(() => {
    if (amountDigits === "") return "";
    return formatAmountInputDigits(amountDigits);
  }, [amountDigits]);

  const amountPlaceholder = useMemo(
    () => minimumAmount.toLocaleString("en-US"),
    [minimumAmount],
  );

  const computedUnitValue = useMemo(() => {
    if (navPerUnit <= 0 || amountNumber <= 0) return 0;
    return amountNumber / navPerUnit;
  }, [amountNumber, navPerUnit]);

  const reinvestPct = useMemo(() => {
    const n = parseInt(pctInput, 10);
    if (pctInput.trim() === "" || !Number.isFinite(n)) return 0;
    return clampPct(n);
  }, [pctInput]);

  const walletDisplay = useMemo(
    () =>
      walletBalance.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [walletBalance],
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

  const onPctChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const v = digitsOnly(e.target.value).slice(0, 3);
    setPctInput(v);
  }, []);

  const onPctBlur = useCallback(() => {
    setPctInput((s) => {
      if (s.trim() === "") return "0";
      return String(clampPct(parseInt(s, 10) || 0));
    });
  }, []);

  const bumpReinvest = useCallback((delta: number) => {
    setPctInput((s) =>
      String(clampPct((parseInt(s, 10) || 0) + delta)),
    );
  }, []);

  const setPresetPct = useCallback((pct: number) => {
    setPctInput(String(pct));
  }, []);

  const canContinue =
    amountNumber >= minimumAmount &&
    amountNumber <= walletBalance &&
    amountNumber > 0 &&
    (!tenorOptions?.length || selectedTenor != null);

  return (
    <div
      className={cn(
        "max-h-[calc(100dvh-32px)] overflow-y-auto overscroll-contain px-8 pb-8 pt-8",
      )}
    >
      <button
        type="button"
        onClick={onBack}
        className={cn(
          "flex size-10 items-center justify-center rounded-full bg-meristem-grey-75 transition-colors",
          "hover:bg-meristem-grey-120 dark:bg-dark-600 dark:hover:bg-dark-500",
        )}
        aria-label="Back"
      >
        <ArrowLeft className="size-5 text-meristem-grey-650 dark:text-dark-100" />
      </button>

      <DialogTitle asChild>
        <h2
          className={cn(
            "mt-8 font-sans text-xl font-normal text-meristem-grey-650",
            "md:text-2xl dark:text-dark-100",
          )}
        >
          Amount To Invest
        </h2>
      </DialogTitle>
      <p className="sr-only">Fund: {fundTitle}</p>

      <div
        className={cn(
          "mt-6 flex items-center justify-between rounded-lg bg-meristem-grey-75 px-4 py-3.5",
          "dark:bg-dark-550",
        )}
      >
        <span className="font-sans text-sm font-normal text-meristem-grey-425 dark:text-dark-200">
          Wallet Balance
        </span>
        <span className="font-sans text-sm font-normal tabular-nums text-meristem-grey-650 dark:text-dark-100">
          {currencySymbol} {walletDisplay}
        </span>
      </div>

      <div className="mt-10 flex flex-col items-center">
        <label className="sr-only" htmlFor="mwml-invest-amount">
          Investment amount
        </label>
        <div className="relative w-full text-center">
          <input
            id="mwml-invest-amount"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={displayAmount}
            onChange={onAmountChange}
            placeholder={amountPlaceholder}
            className={cn(
              "w-full border-0 bg-transparent text-center font-sans text-4xl font-light tracking-tight",
              "text-meristem-grey-650 placeholder:font-light placeholder:text-meristem-grey-300",
              "caret-meristem-grey-900 outline-none focus:ring-0 md:text-5xl",
              "dark:text-dark-100 dark:caret-dark-100 dark:placeholder:text-dark-400",
            )}
          />
        </div>
        <div
          className={cn(
            "mt-4 rounded-md bg-meristem-grey-75 px-3 py-1.5 dark:bg-dark-550",
          )}
        >
          <span className="font-sans text-xs font-normal text-meristem-grey-650 dark:text-dark-200">
            Unit Value: {computedUnitValue.toFixed(2)}
          </span>
        </div>
      </div>

      {tenorOptions?.length ? (
        <div className="mt-10">
          <p className="font-sans text-sm font-normal text-meristem-grey-425 dark:text-dark-200">
            Select Tenor (Days)
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {tenorOptions.map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setSelectedTenor(days)}
                className={cn(
                  "h-9 min-w-[72px] rounded-lg px-3 font-sans text-xs font-medium tabular-nums transition-colors md:h-10",
                  "bg-meristem-grey-75 text-meristem-grey-650 hover:bg-meristem-grey-120",
                  "dark:bg-dark-550 dark:text-dark-100 dark:hover:bg-dark-500",
                  selectedTenor === days &&
                    "bg-meristem-grey-150 ring-2 ring-meristem-grey-300 dark:bg-dark-500 dark:ring-dark-400",
                )}
              >
                {days} {days === 1 ? "day" : "days"}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {showReinvestOptions && <div className="mt-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="font-sans text-sm font-normal text-meristem-grey-425 dark:text-dark-100">
              Reinvest Dividend
            </span>
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center justify-center outline-none"
                    aria-label="What is reinvest dividend?"
                  >
                    <Info className="size-4 text-meristem-grey-350 dark:text-dark-300" />
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  className="max-w-[260px] text-xs"
                >
                  Automatically use your dividends to buy more of the same
                  investment. This helps your portfolio grow faster over time
                  without any extra effort.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={reinvestEnabled}
            onClick={() => setReinvestEnabled((v) => !v)}
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors",
              reinvestEnabled
                ? "bg-[var(--color-mwml-purple-900)]"
                : "bg-meristem-grey-200 dark:bg-dark-500",
            )}
          >
            <span
              className={cn(
                "pointer-events-none inline-block size-5 rounded-full bg-white shadow-sm transition-transform",
                reinvestEnabled ? "translate-x-[22px]" : "translate-x-[2px]",
              )}
            />
          </button>
        </div>

        {reinvestEnabled && (
        <>
        <p className="mt-4 font-sans text-sm font-normal text-meristem-grey-425 dark:text-dark-200">
          Reinvestment Percentage
        </p>
        <div className="mt-4 flex items-center justify-between md:justify-center md:gap-6">
          <button
            type="button"
            onClick={() => bumpReinvest(-1)}
            disabled={reinvestPct <= 0}
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-full bg-[#F4EEF6] transition-opacity hover:opacity-90 md:size-12",
              "disabled:pointer-events-none disabled:opacity-40",
              "dark:bg-dark-600 dark:hover:opacity-95",
            )}
            aria-label="Decrease reinvestment percentage"
          >
            <Minus
              className="size-4 text-meristem-grey-275 md:size-5 dark:text-meristem-grey-400"
              strokeWidth={1.5}
            />
          </button>
          <div className="flex items-center justify-center gap-0.5">
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              aria-label="Reinvestment percentage"
              value={pctInput}
              onChange={onPctChange}
              onBlur={onPctBlur}
              className={cn(
                "w-17 border-0 bg-transparent text-center font-sans text-3xl font-light tabular-nums",
                "text-meristem-grey-650 outline-none focus:ring-0 dark:text-dark-100",
              )}
            />
            <span className="font-sans text-3xl font-light text-meristem-grey-650 dark:text-dark-100">
              %
            </span>
          </div>
          <button
            type="button"
            onClick={() => bumpReinvest(1)}
            disabled={reinvestPct >= 100}
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-full bg-[#F4EEF6] transition-opacity hover:opacity-90 md:size-12",
              "disabled:pointer-events-none disabled:opacity-40",
              "dark:bg-dark-600 dark:hover:opacity-95",
            )}
            aria-label="Increase reinvestment percentage"
          >
            <Plus
              className="size-4 text-meristem-grey-275 md:size-5 dark:text-meristem-grey-400"
              strokeWidth={1.5}
            />
          </button>
        </div>
        <div className="mt-6 grid grid-cols-4 gap-2 md:mt-8">
          {REINVEST_PRESETS.map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => setPresetPct(pct)}
              className={cn(
                "h-9 rounded-lg bg-meristem-grey-75 font-sans text-xs font-medium text-meristem-grey-650 md:h-10",
                "transition-colors hover:bg-meristem-grey-120 dark:bg-dark-550 dark:text-dark-100 dark:hover:bg-dark-500",
                reinvestPct === pct &&
                  "bg-meristem-grey-150 ring-2 ring-meristem-grey-300 dark:bg-dark-500 dark:ring-dark-400",
              )}
            >
              {pct}%
            </button>
          ))}
        </div>
        </>
        )}
      </div>}

      <button
        type="button"
        disabled={!canContinue}
        onClick={() => onContinue(amountNumber, reinvestEnabled ? reinvestPct : 0, reinvestEnabled, selectedTenor ?? undefined)}
        className={cn(
          "mt-14 h-[52px] w-full rounded-xl font-sans text-sm font-semibold text-white transition-colors",
          "bg-dark-750 hover:bg-meristem-grey-900 disabled:cursor-not-allowed disabled:opacity-50",
          "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
        )}
      >
        Continue
      </button>
    </div>
  );
}
