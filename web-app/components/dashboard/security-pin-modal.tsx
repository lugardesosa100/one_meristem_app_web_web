"use client";

import { useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { useVerifyPin, useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const PIN_LENGTH = 4;

interface SecurityPinModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function SecurityPinModal({
  open,
  onOpenChange,
  onSuccess,
}: SecurityPinModalProps) {
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const { user } = useAuth();
  const verifyPin = useVerifyPin();

  function handlePinChange(value: string) {
    setPin(value);
    setPinError(null);
  }

  function handleVerify() {
    if (pin.length !== PIN_LENGTH) {
      setPinError("Please enter your 4-digit PIN");
      return;
    }

    if (!user?.id) {
      setPinError("User not found. Please sign in again.");
      return;
    }

    verifyPin.mutate(
      { pin, userId: user.id },
      {
        onSuccess: (data) => {
          if (!data.data.success) {
            setPin("");
            setPinError(data.data.message || "Incorrect PIN. Please try again.");
            return;
          }
          setPin("");
          setPinError(null);
          onOpenChange(false);
          onSuccess();
        },
        onError: () => {
          setPin("");
          setPinError("Incorrect PIN. Please try again.");
        },
      }
    );
  }

  function handleOpenChange(value: boolean) {
    if (!value) {
      setPin("");
      setPinError(null);
    }
    onOpenChange(value);
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className={cn(
            "fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm",
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
          )}
        />
        <DialogPrimitive.Content
          className={cn(
            "fixed top-[50%] left-[50%] z-[60] w-full max-w-[calc(100%-3rem)] translate-x-[-50%] translate-y-[-50%]",
            "rounded-2xl border border-meristem-grey-150 bg-white p-6 shadow-xl dark:border-dark-500 dark:bg-dark-800",
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
            "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
            "sm:max-w-sm",
          )}
        >
          <div className="flex items-center justify-between">
            <DialogPrimitive.Title className="text-base font-normal text-meristem-grey-650 dark:text-dark-100">
              Enter Security PIN
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              className={cn(
                "flex size-8 items-center justify-center rounded-full transition-colors",
                "hover:bg-meristem-grey-75 dark:hover:bg-dark-600",
              )}
            >
              <X className="size-4 text-meristem-grey-650 dark:text-dark-100" />
              <span className="sr-only">Close</span>
            </DialogPrimitive.Close>
          </div>

          <div className="mt-6 flex flex-col items-center gap-6">
            <InputOTP
              maxLength={PIN_LENGTH}
              value={pin}
              onChange={handlePinChange}
              disabled={verifyPin.isPending}
            >
              <InputOTPGroup>
                {Array.from({ length: PIN_LENGTH }).map((_, i) => (
                  <InputOTPSlot
                    key={i}
                    index={i}
                    className="h-14 w-14 sm:h-[72px] sm:w-[72px]"
                    aria-invalid={!!pinError}
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>

            {pinError && (
              <p className="text-sm text-error">{pinError}</p>
            )}

            <Button
              onClick={handleVerify}
              disabled={pin.length !== PIN_LENGTH || verifyPin.isPending}
              className="w-full rounded-xl bg-dark-750 py-3.5 text-sm font-normal text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-meristem-grey-175 dark:text-dark-800 dark:hover:bg-dark-200"
            >
              {verifyPin.isPending ? "Verifying..." : "Verify"}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
