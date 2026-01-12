"use client";

import { forwardRef, useState, useRef, useEffect } from "react";
import { ChevronDown, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

interface CountryCode {
  code: string;
  flag: string;
  dialCode: string;
}

// Only Nigerian for now, but structured to be easily extended
const countryCodes: CountryCode[] = [
  { code: "NG", flag: "🇳🇬", dialCode: "+234" },
];

interface PhoneInputProps {
  value?: { countryCode: string; number: string };
  onChange?: (value: { countryCode: string; number: string }) => void;
  onBlur?: () => void;
  placeholder?: string;
  className?: string;
  error?: boolean;
  disabled?: boolean;
  locked?: boolean;
}

export const PhoneInput = forwardRef<HTMLDivElement, PhoneInputProps>(
  (
    {
      value,
      onChange,
      onBlur,
      placeholder = "Enter phone number",
      className,
      error,
      disabled,
      locked = false,
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const currentValue = value ?? { countryCode: "NG", number: "" };

    const handleCountryChange = (
      e: React.MouseEvent<HTMLButtonElement>,
      countryCode: string
    ) => {
      e.preventDefault();
      e.stopPropagation();
      onChange?.({ ...currentValue, countryCode });
      setIsOpen(false);
    };

    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const rawValue = e.target.value.replace(/\D/g, "");
      onChange?.({ ...currentValue, number: rawValue });
    };

    const currentCountry = countryCodes.find(
      (c) => c.code === currentValue.countryCode
    ) || countryCodes[0];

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
          (disabled || locked) && "opacity-50",
          className
        )}
      >
        <div ref={dropdownRef} className="relative">
          <button
            ref={buttonRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!disabled && !locked) setIsOpen(!isOpen);
            }}
            disabled={disabled || locked}
            className="flex h-12 min-w-[110px] items-center gap-2 border-r border-meristem-grey-150 bg-white px-3 text-sm font-medium transition-colors hover:bg-meristem-grey-75 dark:border-dark-300 dark:bg-dark-500 dark:hover:bg-dark-400"
          >
            <span className="text-base">{currentCountry.flag}</span>
            <span className="text-meristem-grey-700 dark:text-white">
              {currentCountry.dialCode}
            </span>
            {!locked && (
              <ChevronDown className="ml-auto size-4 text-meristem-grey-400" />
            )}
          </button>

          {isOpen && !locked && (
            <div className="absolute left-0 top-full z-[100] mt-1 min-w-[160px] overflow-hidden rounded-md border border-meristem-grey-150 bg-white shadow-lg dark:border-dark-300 dark:bg-dark-500">
              {countryCodes.map((country) => (
                <button
                  key={country.code}
                  type="button"
                  onClick={(e) => handleCountryChange(e, country.code)}
                  className={cn(
                    "flex w-full items-center gap-2 px-3 py-2 text-sm transition-colors hover:bg-meristem-grey-75 dark:hover:bg-dark-400",
                    country.code === currentValue.countryCode &&
                      "bg-meristem-grey-75 dark:bg-dark-400"
                  )}
                >
                  <span>{country.flag}</span>
                  <span className="text-meristem-grey-700 dark:text-white">
                    {country.dialCode}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative flex flex-1 items-center">
          <input
            type="text"
            inputMode="tel"
            value={currentValue.number}
            onChange={handleNumberChange}
            onBlur={onBlur}
            placeholder={placeholder}
            disabled={disabled || locked}
            className="h-12 flex-1 border-0 bg-transparent px-3 text-sm text-meristem-grey-700 placeholder:text-meristem-grey-300 focus:outline-none focus:ring-0 dark:text-white dark:placeholder:text-meristem-grey-400"
          />
          {locked && (
            <div className="absolute right-3 flex items-center">
              <Lock className="size-4 text-meristem-grey-400" />
            </div>
          )}
        </div>
      </div>
    );
  }
);

PhoneInput.displayName = "PhoneInput";
