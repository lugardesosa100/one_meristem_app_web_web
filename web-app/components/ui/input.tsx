import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground text-[#868D96] dark:text-[#D4D4D4] placeholder:text-[#868D96] dark:placeholder:text-meristem-grey-300 selection:bg-primary selection:text-primary-foreground bg-meristem-grey-550 dark:bg-[#191919] h-10 w-full min-w-0 rounded-md border-0 dark:border dark:border-[#484848] px-3 py-1 text-base shadow-xs transition-[border-color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus:border focus:border-[#C7CACF] dark:focus:border-[#C7CACF] focus-visible:border focus-visible:border-[#C7CACF] dark:focus-visible:border-[#C7CACF] focus-visible:outline-none",
        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  );
}

export { Input };
