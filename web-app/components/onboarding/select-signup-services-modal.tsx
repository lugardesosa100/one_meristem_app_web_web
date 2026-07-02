"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export interface SignupService {
  code: string;
  label: string;
  description: string;
  icon: string;
}

export const SIGNUP_SERVICES: SignupService[] = [
  {
    code: "MWML",
    label: "Wealth Management",
    description: "Mutual funds, Discounted Instruments, Fixed Income, Savings, etc.",
    icon: "/svgs/Wealth-Management(Green).svg",
  },
  {
    code: "MSBL",
    label: "Stockbroking",
    description: "Access markets with reliable execution, real-time pricing, and expert insights",
    icon: "/svgs/Brokers.svg",
  },
  {
    code: "MTL",
    label: "Estate Planning",
    description: "Structured fiduciary solutions for managing assets, trusts, and estates",
    icon: "/svgs/Trustees(Green).svg",
  },
  {
    code: "MRPSL",
    label: "Registrars & Probate Services",
    description: "Professional management of shares, probate, and estate administration",
    icon: "/svgs/Registrars-and-Probates(green).svg",
  },
];

interface SelectSignupServicesModalProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultSelected?: string[];
  onContinue: (selected: string[]) => void;
}

export function SelectSignupServicesModal({
  open,
  onOpenChange,
  defaultSelected = [],
  onContinue,
}: SelectSignupServicesModalProps) {
  const [selected, setSelected] = useState<string[]>(defaultSelected);

  const toggle = (code: string) => {
    setSelected((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className="sm:max-w-[640px] max-h-[90vh] overflow-y-auto p-0 gap-0 rounded-2xl"
      >
        <div className="p-6 pb-0">
          <DialogTitle className="text-2xl font-medium text-meristem-grey-700 dark:text-dark-50">
            How would you like to use one meristem?
          </DialogTitle>
          <p className="mt-2 text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
            Select the service(s) you would like to subscribe to
          </p>
        </div>

        <div className="flex flex-col gap-4 p-6">
          {SIGNUP_SERVICES.map((service) => {
            const isSelected = selected.includes(service.code);
            return (
              <div
                key={service.code}
                role="button"
                tabIndex={0}
                onClick={() => toggle(service.code)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggle(service.code);
                  }
                }}
                aria-pressed={isSelected}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-4 rounded-lg border p-4 text-left transition-colors",
                  isSelected
                    ? "border-[#19191B] dark:border-dark-50"
                    : "border-meristem-grey-200 hover:bg-meristem-grey-50 dark:border-dark-350 dark:hover:bg-dark-350"
                )}
              >
                <Image
                  src={service.icon}
                  alt={service.label}
                  width={56}
                  height={56}
                  className="size-14 shrink-0 object-contain"
                />
                <div className="flex-1">
                  <p className="text-base font-medium text-meristem-grey-700 dark:text-dark-50">
                    {service.label}
                  </p>
                  <p className="mt-0.5 text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                    {service.description}
                  </p>
                </div>
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={() => toggle(service.code)}
                  onClick={(e) => e.stopPropagation()}
                  className="size-5 shrink-0 rounded-[4px] border-meristem-grey-300 bg-transparent data-[state=checked]:bg-transparent data-[state=checked]:border-[#292C33] data-[state=checked]:text-[#292C33] dark:data-[state=checked]:bg-transparent"
                />
              </div>
            );
          })}
        </div>

        <div className="p-6 pt-0">
          <Button
            onClick={() => onContinue(selected)}
            disabled={selected.length === 0}
            className="h-12 w-full rounded-md bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 disabled:bg-meristem-grey-200 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90 dark:disabled:bg-dark-350 disabled:opacity-100"
          >
            Continue
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
