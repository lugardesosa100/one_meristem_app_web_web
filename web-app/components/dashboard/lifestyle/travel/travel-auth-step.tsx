"use client";

import { useState } from "react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";

const PIN_LENGTH = 4;

interface TravelAuthStepProps {
  onVerified: () => void;
}

export function TravelAuthStep({ onVerified }: TravelAuthStepProps) {
  const [pin, setPin] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const handlePinChange = (value: string) => {
    setPin(value);
    if (value.length === PIN_LENGTH) {
      setIsVerifying(true);
      setTimeout(() => {
        onVerified();
      }, 700);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-medium text-meristem-grey-700 dark:text-white">Authentication Method</h2>
        <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">
          Enter your security PIN to continue
        </p>
      </div>

      {isVerifying ? (
        <div className="flex justify-center py-6">
          <Spinner className="size-6" />
        </div>
      ) : (
        <InputOTP maxLength={PIN_LENGTH} value={pin} onChange={handlePinChange}>
          <InputOTPGroup>
            {Array.from({ length: PIN_LENGTH }).map((_, i) => (
              <InputOTPSlot key={i} index={i} className="h-14 w-14 sm:h-16 sm:w-16" />
            ))}
          </InputOTPGroup>
        </InputOTP>
      )}
    </div>
  );
}
