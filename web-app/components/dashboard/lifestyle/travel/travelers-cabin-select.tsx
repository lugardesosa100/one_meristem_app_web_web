"use client";

import { ChevronDown, Minus, Plus } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CABIN_CLASSES, type CabinClass } from "@/data/travel-mock-data";
import type { TravelerCount } from "@/store/travel-store";

interface TravelersCabinSelectProps {
  travelers: TravelerCount;
  onTravelersChange: (travelers: TravelerCount) => void;
  cabinClass: CabinClass;
  onCabinClassChange: (cabinClass: CabinClass) => void;
}

function totalTravelers(travelers: TravelerCount): number {
  return travelers.adults + travelers.children + travelers.infants;
}

function Counter({
  label,
  sublabel,
  value,
  min,
  onChange,
}: {
  label: string;
  sublabel: string;
  value: number;
  min: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="text-sm font-medium text-meristem-grey-700 dark:text-white">{label}</p>
        <p className="text-xs text-meristem-grey-400 dark:text-dark-200">{sublabel}</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="flex size-8 items-center justify-center rounded-full border border-meristem-grey-200 text-meristem-grey-500 transition-colors disabled:opacity-40 dark:border-dark-400 dark:text-dark-200"
        >
          <Minus className="size-3.5" />
        </button>
        <span className="w-4 text-center text-sm font-medium text-meristem-grey-700 dark:text-white">{value}</span>
        <button
          type="button"
          onClick={() => onChange(value + 1)}
          className="flex size-8 items-center justify-center rounded-full border border-msbl-green-750 text-msbl-green-750 transition-colors dark:border-msbl-green dark:text-msbl-green"
        >
          <Plus className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

export function TravelersCabinSelect({
  travelers,
  onTravelersChange,
  cabinClass,
  onCabinClassChange,
}: TravelersCabinSelectProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-1.5">
        <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Travelers</label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="h-12 w-full justify-between rounded-lg border-meristem-grey-150 bg-white px-3 text-sm font-normal dark:border-dark-500 dark:bg-dark-700"
            >
              {totalTravelers(travelers)} {totalTravelers(travelers) === 1 ? "Adult" : "Travelers"}
              <ChevronDown className="size-4 text-meristem-grey-300" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 divide-y divide-meristem-grey-150 rounded-xl border-meristem-grey-150 p-4 dark:divide-dark-500 dark:border-dark-500" align="start">
            <Counter
              label="Adults"
              sublabel="12+ years"
              value={travelers.adults}
              min={1}
              onChange={(adults) => onTravelersChange({ ...travelers, adults })}
            />
            <Counter
              label="Children"
              sublabel="2-11 years"
              value={travelers.children}
              min={0}
              onChange={(children) => onTravelersChange({ ...travelers, children })}
            />
            <Counter
              label="Infants"
              sublabel="Under 2 years"
              value={travelers.infants}
              min={0}
              onChange={(infants) => onTravelersChange({ ...travelers, infants })}
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs text-meristem-grey-400 dark:text-dark-200">Cabin Class</label>
        <Select value={cabinClass} onValueChange={(value) => onCabinClassChange(value as CabinClass)}>
          <SelectTrigger className="h-12 w-full rounded-lg border-meristem-grey-150 bg-white dark:border-dark-500 dark:bg-dark-700">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CABIN_CLASSES.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
