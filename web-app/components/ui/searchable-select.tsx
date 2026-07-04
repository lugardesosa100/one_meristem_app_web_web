"use client";

import { ChevronDown, Search } from "lucide-react";
import { useId, useMemo, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export interface SearchableSelectOption {
  id: string | number;
  name: string;
}

interface SearchableSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: SearchableSelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
  "aria-invalid"?: boolean;
}

export function SearchableSelect({
  value,
  onValueChange,
  options,
  placeholder = "Select Option",
  searchPlaceholder = "Search...",
  isLoading = false,
  disabled = false,
  className,
  "aria-invalid": ariaInvalid,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const listboxId = useId();

  const filteredOptions = useMemo(() => {
    if (!query.trim()) return options;
    const lower = query.toLowerCase();
    return options.filter((option) => option.name.toLowerCase().includes(lower));
  }, [options, query]);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          disabled={disabled || isLoading}
          aria-invalid={ariaInvalid}
          className={cn(
            "flex h-10 w-full items-center justify-between rounded-md border border-neutral-350 bg-neutral-50 px-3 py-1 text-sm shadow-xs outline-none transition-[border-color,box-shadow] disabled:cursor-not-allowed disabled:opacity-50 dark:border-dark-300 dark:bg-dark-650",
            "aria-invalid:border aria-invalid:border-destructive",
            className
          )}
        >
          {isLoading ? (
            <span className="flex items-center gap-2 text-muted-foreground">
              <Spinner className="size-3" />
              Loading...
            </span>
          ) : (
            <span
              className={cn(
                value ? "text-meristem-grey-700 dark:text-dark-100" : "text-meristem-grey-300 dark:text-meristem-grey-300"
              )}
            >
              {value || placeholder}
            </span>
          )}
          <ChevronDown className="size-4 shrink-0 text-meristem-grey-400" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        id={listboxId}
        align="start"
        className="w-[--radix-popover-trigger-width] p-0"
      >
        <div className="flex items-center gap-2 border-b border-meristem-grey-150 px-3 py-2 dark:border-dark-300">
          <Search className="size-4 shrink-0 text-meristem-grey-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full bg-transparent text-sm text-meristem-grey-700 outline-none placeholder:text-meristem-grey-300 dark:text-dark-100"
          />
        </div>
        <div className="max-h-60 overflow-y-auto p-1">
          {filteredOptions.length === 0 && (
            <p className="px-3 py-2 text-sm text-meristem-grey-400 dark:text-meristem-grey-500">
              No results found
            </p>
          )}
          {filteredOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                onValueChange(option.name);
                setOpen(false);
                setQuery("");
              }}
              className={cn(
                "flex w-full items-center rounded-md px-3 py-2 text-left text-sm text-meristem-grey-700 hover:bg-meristem-grey-100 dark:text-dark-100 dark:hover:bg-dark-600",
                option.name === value && "bg-meristem-grey-100 dark:bg-dark-600"
              )}
            >
              {option.name}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
