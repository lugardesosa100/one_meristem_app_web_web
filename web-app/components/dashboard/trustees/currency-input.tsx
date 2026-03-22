"use client";

import { forwardRef, useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { currencies } from "./asset-form-data";
import type { CurrencyCode } from "./types";

interface CurrencyInputProps {
  value?: { currency: string; amount: string };
  onChange?: (value: { currency: string; amount: string }) => void;
  onBlur?: () => void;
  placeholder?: string;
  className?: string;
  error?: boolean;
  disabled?: boolean;
}

export const CurrencyInput = forwardRef<HTMLDivElement, CurrencyInputProps>(
  (
    {
      value,
      onChange,
      onBlur,
      placeholder = "Enter amount",
      className,
      error,
      disabled,
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const currentValue = value ?? { currency: "NGN", amount: "" };

    const handleCurrencyChange = (
      e: React.MouseEvent<HTMLButtonElement>,
      currency: string
    ) => {
      e.preventDefault();
      e.stopPropagation();
      onChange?.({ ...currentValue, currency });
      setIsOpen(false);
    };

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const rawValue = e.target.value.replace(/[^0-9.]/g, "");
      onChange?.({ ...currentValue, amount: rawValue });
    };

    const currentCurrency = currencies.find(
      (c) => c.code === currentValue.currency
    );

    useEffect(() => {
      if (!isOpen) return;

      const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as Node;
        if (
          dropdownRef.current &&
          buttonRef.current &&
          !dropdownRef.current.contains(target) &&
          !buttonRef.current.contains(target)
        ) {
          setIsOpen(false);
        }
      };

      // Use a small delay to ensure the dropdown is rendered
      const timeoutId = setTimeout(() => {
        document.addEventListener("mousedown", handleClickOutside);
      }, 0);

      return () => {
        clearTimeout(timeoutId);
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, [isOpen]);

    return (
      <div
        ref={ref}
        className={cn(
          "flex h-12 w-full overflow-hidden rounded-md border border-meristem-grey-150 bg-meristem-grey-350 dark:border-dark-300 dark:bg-dark-650",
          error && "border-destructive",
          disabled && "opacity-50",
          className
        )}
      >
        <div ref={dropdownRef} className="relative">
          <button
            ref={buttonRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!disabled) setIsOpen(!isOpen);
            }}
            disabled={disabled}
            className="flex h-12 min-w-[110px] items-center gap-2 border-r border-meristem-grey-150 bg-white px-3 text-sm font-medium transition-colors hover:bg-meristem-grey-75 dark:border-dark-300 dark:bg-dark-500 dark:hover:bg-dark-400"
          >
            <span className="text-base">{currentCurrency?.flag}</span>
            <span className="text-meristem-grey-700 dark:text-white">
              {currentValue.currency}
            </span>
            <ChevronDown className="ml-auto size-4 text-meristem-grey-400" />
          </button>

          {isOpen && (
            <div className="absolute left-0 top-full z-100 mt-1 min-w-[160px] overflow-hidden rounded-md border border-meristem-grey-150 bg-white shadow-lg dark:border-dark-300 dark:bg-dark-500">
              {currencies.map((currency) => (
                <button
                  key={currency.code}
                  type="button"
                  onClick={(e) => handleCurrencyChange(e, currency.code)}
                  className={cn(
                    "flex w-full items-center gap-2 px-3 py-2 text-sm transition-colors hover:bg-meristem-grey-75 dark:hover:bg-dark-400",
                    currency.code === currentValue.currency &&
                      "bg-meristem-grey-75 dark:bg-dark-400"
                  )}
                >
                  <span>{currency.flag}</span>
                  <span className="text-meristem-grey-700 dark:text-white">
                    {currency.code}
                  </span>
                  <span className="text-meristem-grey-400">
                    ({currency.symbol})
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <input
          type="text"
          inputMode="decimal"
          value={currentValue.amount}
          onChange={handleAmountChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          className="h-12 flex-1 border-0 bg-transparent px-3 text-sm text-meristem-grey-700 placeholder:text-meristem-grey-300 focus:outline-none focus:ring-0 dark:text-white dark:placeholder:text-meristem-grey-400"
        />
      </div>
    );
  }
);

CurrencyInput.displayName = "CurrencyInput";

interface CurrencySelectProps {
  value: CurrencyCode;
  onChange: (value: CurrencyCode) => void;
  className?: string;
}

export function CurrencySelect({
  value,
  onChange,
  className,
}: CurrencySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const currentCurrency = currencies.find((c) => c.code === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={dropdownRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 text-sm font-medium"
      >
        <span className="text-sm">{currentCurrency?.flag}</span>
        <span>{currentCurrency?.name}</span>
        <ChevronDown className="size-4 opacity-50" />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full z-[100] mt-1 min-w-[160px] overflow-hidden rounded-md border border-meristem-grey-150 bg-white shadow-lg dark:border-dark-300 dark:bg-dark-500">
          {currencies.map((currency) => (
            <button
              key={currency.code}
              type="button"
              onClick={() => {
                onChange(currency.code);
                setIsOpen(false);
              }}
              className={cn(
                "flex w-full items-center gap-2 px-3 py-2 text-sm transition-colors hover:bg-meristem-grey-75 dark:hover:bg-dark-400",
                currency.code === value &&
                  "bg-meristem-grey-75 dark:bg-dark-400"
              )}
            >
              <span>{currency.flag}</span>
              <span className="text-meristem-grey-700 dark:text-white">
                {currency.name}
              </span>
              <span className="text-meristem-grey-400">
                ({currency.symbol})
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
