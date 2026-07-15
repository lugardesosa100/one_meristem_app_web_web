import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground text-meristem-grey-300 dark:text-dark-100 placeholder:text-meristem-grey-300 dark:placeholder:text-meristem-grey-300 selection:bg-primary selection:text-primary-foreground bg-neutral-50 dark:bg-dark-650 border border-neutral-350 dark:border-dark-300 h-10 w-full min-w-0 rounded-md px-3 py-1 text-base shadow-xs transition-[border-color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus:border focus:border-dark-150 dark:focus:border-dark-150 focus-visible:border focus-visible:border-dark-150 dark:focus-visible:border-dark-150 focus-visible:outline-none",
        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  );
}

export { Input };
