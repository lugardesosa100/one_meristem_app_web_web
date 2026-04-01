"use client";

import { useCallback, useMemo, useState, type ChangeEvent } from "react";
import { ArrowLeft, Minus, Plus } from "lucide-react";
import { DialogTitle } from "@/components/ui/dialog";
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
  onContinue: (amount: number, reinvestmentPercent: number) => void;
}

export function MwmlProductAmountStep({
  onBack,
  fundTitle,
  minimumAmount,
  navPerUnit,
  walletBalance,
  currencySymbol = "₦",
  onContinue,
}: MwmlProductAmountStepProps) {
  const [amountDigits, setAmountDigits] = useState("");
  const [pctInput, setPctInput] = useState("5");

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
    amountNumber > 0;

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
            "mt-8 font-sans text-xl font-medium text-meristem-grey-650",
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

      <div className="mt-10">
        <p className="font-sans text-sm font-normal text-meristem-grey-425 dark:text-dark-200">
          Reinvestment Percentage
        </p>
        <div className="mt-4 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => bumpReinvest(-1)}
            disabled={reinvestPct <= 0}
            className={cn(
              "flex size-12 shrink-0 items-center justify-center rounded-full bg-[#F4EEF6] transition-opacity hover:opacity-90",
              "disabled:pointer-events-none disabled:opacity-40",
              "dark:bg-dark-600 dark:hover:opacity-95",
            )}
            aria-label="Decrease reinvestment percentage"
          >
            <Minus
              className="size-5 text-meristem-grey-275 dark:text-meristem-grey-400"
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
                "w-17 border-0 bg-transparent text-center font-sans text-3xl font-semibold tabular-nums",
                "text-meristem-grey-650 outline-none focus:ring-0 dark:text-dark-100",
              )}
            />
            <span className="font-sans text-3xl font-semibold text-meristem-grey-650 dark:text-dark-100">
              %
            </span>
          </div>
          <button
            type="button"
            onClick={() => bumpReinvest(1)}
            disabled={reinvestPct >= 100}
            className={cn(
              "flex size-12 shrink-0 items-center justify-center rounded-full bg-[#F4EEF6] transition-opacity hover:opacity-90",
              "disabled:pointer-events-none disabled:opacity-40",
              "dark:bg-dark-600 dark:hover:opacity-95",
            )}
            aria-label="Increase reinvestment percentage"
          >
            <Plus
              className="size-5 text-meristem-grey-275 dark:text-meristem-grey-400"
              strokeWidth={1.5}
            />
          </button>
        </div>
        <div
          className={cn(
            "mt-8 flex w-full flex-wrap justify-center gap-x-2 gap-y-2",
          )}
        >
          {REINVEST_PRESETS.map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => setPresetPct(pct)}
              className={cn(
                "h-10 w-[112px] shrink-0 rounded-lg bg-meristem-grey-75 font-sans text-xs font-medium text-meristem-grey-650",
                "transition-colors hover:bg-meristem-grey-120 dark:bg-dark-550 dark:text-dark-100 dark:hover:bg-dark-500",
                reinvestPct === pct &&
                  "bg-meristem-grey-150 ring-2 ring-meristem-grey-300 dark:bg-dark-500 dark:ring-dark-400",
              )}
            >
              {pct}%
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        disabled={!canContinue}
        onClick={() => onContinue(amountNumber, reinvestPct)}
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
