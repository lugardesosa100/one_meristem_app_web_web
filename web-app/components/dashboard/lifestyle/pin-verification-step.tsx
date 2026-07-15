"use client";

import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";

const PIN_LENGTH = 4;

interface PinVerificationStepProps {
  pin: string;
  onPinChange: (value: string) => void;
  onSubmit: () => void;
  error?: string | null;
  isInitiating?: boolean;
  isVerifying?: boolean;
}

export function PinVerificationStep({
  pin,
  onPinChange,
  onSubmit,
  error,
  isInitiating = false,
  isVerifying = false,
}: PinVerificationStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">Authentication Method</h2>
        <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">
          Enter your security PIN to continue
        </p>
      </div>

      {isInitiating ? (
        <div className="flex justify-center py-4">
          <Spinner className="size-6" />
        </div>
      ) : (
        <InputOTP maxLength={PIN_LENGTH} value={pin} onChange={onPinChange} disabled={isVerifying}>
          <InputOTPGroup>
            {Array.from({ length: PIN_LENGTH }).map((_, i) => (
              <InputOTPSlot key={i} index={i} className="h-14 w-14 sm:h-16 sm:w-16" aria-invalid={!!error} />
            ))}
          </InputOTPGroup>
        </InputOTP>
      )}

      {error && <p className="text-sm text-error">{error}</p>}

      <Button
        type="button"
        onClick={onSubmit}
        disabled={pin.length !== PIN_LENGTH || isVerifying || isInitiating}
        className="h-12 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
      >
        {isVerifying ? (
          <>
            <Spinner className="size-4" />
            Verifying...
          </>
        ) : (
          "Continue"
        )}
      </Button>
    </div>
  );
}
