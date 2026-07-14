"use client";

import Image from "next/image";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NetworkOption {
  id: string;
  label: string;
  logo: string;
}

export const NETWORK_OPTIONS: NetworkOption[] = [
  { id: "AIRTEL", label: "Airtel", logo: "/images/airtel-logo.png" },
  { id: "MTN", label: "MTN", logo: "/images/mtn-logo.jpeg" },
  { id: "GLO", label: "Glo", logo: "/images/glo-logo.jpeg" },
  { id: "T2", label: "T2", logo: "/images/t2-logo.png" },
];

interface NetworkSelectGridProps {
  value: string | null;
  onChange: (id: string) => void;
  disabled?: boolean;
}

export function NetworkSelectGrid({ value, onChange, disabled = false }: NetworkSelectGridProps) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs text-meristem-grey-400 dark:text-dark-200">Select Network</p>
      <div className="grid grid-cols-4 gap-2.5">
        {NETWORK_OPTIONS.map((network) => {
          const isSelected = value === network.id;
          return (
            <button
              key={network.id}
              type="button"
              disabled={disabled}
              onClick={() => onChange(network.id)}
              className={cn(
                "relative flex flex-col items-center gap-1.5 rounded-lg border p-3 transition-colors",
                isSelected
                  ? "border-[#003DA5] bg-[#003DA5]/5 dark:border-[#5091cd] dark:bg-[#003DA5]/10"
                  : "border-meristem-grey-150 hover:border-meristem-grey-300 dark:border-dark-500 dark:hover:border-dark-400"
              )}
            >
              {isSelected && (
                <span className="absolute right-1 top-1 flex size-3.5 items-center justify-center rounded-full bg-[#003DA5] text-white dark:bg-[#5091cd]">
                  <Check className="size-2.5" strokeWidth={3} />
                </span>
              )}
              <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white">
                <Image src={network.logo} alt={network.label} fill sizes="36px" className="object-cover" />
              </span>
              <span className="text-xs font-medium text-meristem-grey-650 dark:text-dark-100">{network.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
