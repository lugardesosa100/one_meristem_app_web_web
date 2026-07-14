"use client";

import { CalendarDays } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface TravelDateFieldProps {
  label: string;
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
  minDate?: Date;
}

export function TravelDateField({ label, value, onChange, minDate }: TravelDateFieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs text-meristem-grey-400 dark:text-dark-200">{label}</label>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className={cn(
              "h-12 w-full justify-between rounded-lg border-meristem-grey-150 bg-white px-3 text-sm font-normal dark:border-dark-500 dark:bg-dark-700",
              !value && "text-meristem-grey-300"
            )}
          >
            {value ? format(value, "MM-dd-yyyy") : "MM-DD-YYYY"}
            <CalendarDays className="size-4 text-meristem-grey-300" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto rounded-xl border-meristem-grey-150 p-0 dark:border-dark-500" align="start">
          <Calendar
            mode="single"
            selected={value}
            onSelect={onChange}
            disabled={minDate ? (date) => date < minDate : undefined}
            captionLayout="dropdown"
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
