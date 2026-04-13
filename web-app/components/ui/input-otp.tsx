"use client";

import * as React from "react";
import { OTPInput, OTPInputContext } from "input-otp";
import { MinusIcon } from "lucide-react";

import { cn } from "@/lib/utils";

function InputOTP({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string;
}) {
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn(
        "flex items-center gap-2 has-disabled:opacity-50",
        containerClassName
      )}
      className={cn("disabled:cursor-not-allowed", className)}
      {...props}
    />
  );
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn("flex items-center gap-3", className)}
      {...props}
    />
  );
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  index: number;
}) {
  const inputOTPContext = React.useContext(OTPInputContext);
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {};
  const [masked, setMasked] = React.useState(false);
  const prevChar = React.useRef<string | undefined>(undefined);

  React.useEffect(() => {
    if (char && char !== prevChar.current) {
      setMasked(false);
      const timer = setTimeout(() => setMasked(true), 500);
      prevChar.current = char;
      return () => clearTimeout(timer);
    }
    if (!char) {
      setMasked(false);
      prevChar.current = undefined;
    }
  }, [char]);

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cn(
        "relative flex h-[72px] w-[72px] items-center justify-center rounded-[17px] border-[1.5px] border-meristem-grey-150 dark:border-dark-300 bg-neutral-50 dark:bg-dark-650 text-base font-medium text-meristem-grey-600 dark:text-dark-100 shadow-xs transition-all outline-none data-[active=true]:border-dark-150 dark:data-[active=true]:border-dark-150 data-[active=true]:ring-0 data-[active=true]:ring-offset-0 aria-invalid:border-error dark:aria-invalid:border-error focus-visible:border-dark-150 dark:focus-visible:border-dark-150 focus-visible:outline-none",
        className
      )}
      {...props}
    >
      {char && (
        masked ? (
          <span className="text-2xl font-medium text-msbl-green-250 dark:text-meristem-green">
            *
          </span>
        ) : (
          <span className="text-lg font-medium text-meristem-grey-600 dark:text-dark-100">
            {char}
          </span>
        )
      )}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="animate-caret-blink bg-meristem-grey-600 dark:bg-dark-100 h-5 w-px duration-1000" />
        </div>
      )}
    </div>
  );
}

function InputOTPSeparator({ ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="input-otp-separator" role="separator" {...props}>
      <MinusIcon />
    </div>
  );
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator };
