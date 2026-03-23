"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export interface FormSelectOption {
  id: string | number;
  name: string;
}

interface FormSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: FormSelectOption[];
  placeholder?: string;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
  "aria-invalid"?: boolean;
}

export function FormSelect({
  value,
  onValueChange,
  options,
  placeholder = "Select Option",
  isLoading = false,
  disabled = false,
  className,
  "aria-invalid": ariaInvalid,
}: FormSelectProps) {
  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled || isLoading}>
      <SelectTrigger
        className={cn("h-12 w-full", className)}
        aria-invalid={ariaInvalid}
      >
        {isLoading ? (
          <span className="flex items-center gap-2 text-muted-foreground">
            <Spinner className="size-3" />
            Loading...
          </span>
        ) : (
          <SelectValue placeholder={placeholder} />
        )}
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.id} value={option.name}>
            {option.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
