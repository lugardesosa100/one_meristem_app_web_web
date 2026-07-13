"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const ORDER_DURATION_OPTIONS = [
  "Good for today only",
  "Good for 7 days",
  "Good for 10 days",
  "Good for 14 days",
] as const;

interface OrderDurationSelectProps {
  value: string;
  onValueChange: (value: string) => void;
}

export function OrderDurationSelect({ value, onValueChange }: OrderDurationSelectProps) {
  return (
    <Select value={value || undefined} onValueChange={onValueChange}>
      <SelectTrigger className="h-12 w-full rounded-md border-meristem-grey-150 bg-white px-4 text-sm font-medium text-meristem-grey-700 dark:border-dark-400 dark:bg-dark-650 dark:text-white">
        <SelectValue placeholder="Choose Order Duration" />
      </SelectTrigger>
      <SelectContent>
        {ORDER_DURATION_OPTIONS.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
