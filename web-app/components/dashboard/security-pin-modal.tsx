"use client";

import { useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { AccountLockedSelfie } from "@/components/onboarding/account-locked-selfie";
import { useVerifyPin, useAuth } from "@/hooks/use-auth";
import { handleApiError } from "@/lib/axios";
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
  const [isPinLocked, setIsPinLocked] = useState(false);
  const { user } = useAuth();
  const verifyPin = useVerifyPin();

  function isPinLockedError(error: unknown): boolean {
    const apiError = handleApiError(error);
    const desc = (apiError.error_description ?? "").toLowerCase();
    const msg = (apiError.message ?? "").toLowerCase();
    return desc.includes("lock") || msg.includes("lock");
  }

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
            const msg = (data.data.message ?? "").toLowerCase();
            if (msg.includes("lock")) {
              setIsPinLocked(true);
            } else {
              setPinError(data.data.message || "Incorrect PIN. Please try again.");
            }
            return;
          }
          setPin("");
          setPinError(null);
          onOpenChange(false);
          onSuccess();
        },
        onError: (error) => {
          setPin("");
          if (isPinLockedError(error)) {
            setIsPinLocked(true);
          } else {
            setPinError("Incorrect PIN. Please try again.");
          }
        },
      }
    );
  }

  function handleOpenChange(value: boolean) {
    if (!value) {
      setPin("");
      setPinError(null);
      setIsPinLocked(false);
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
              {isPinLocked ? "PIN Locked" : "Enter Security PIN"}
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

          {isPinLocked ? (
            <div className="mt-4">
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 dark:border-red-900/40 dark:bg-red-950/30">
                <p className="text-sm font-medium text-red-700 dark:text-red-400">Security PIN Locked</p>
                <p className="mt-1 text-xs text-red-600 dark:text-red-500">
                  Your security PIN has been locked due to multiple failed attempts. Verify your identity to unlock it.
                </p>
              </div>
              <AccountLockedSelfie
                email={user?.email ?? ""}
                onSuccess={() => {
                  setIsPinLocked(false);
                  onOpenChange(false);
                  onSuccess();
                }}
                onCancel={() => {
                  setIsPinLocked(false);
                  onOpenChange(false);
                }}
              />
            </div>
          ) : (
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
                <div className="flex w-full flex-col items-center gap-2">
                  <p className="text-center text-sm text-error">{pinError}</p>
                  {pinError.toLowerCase().includes("lock") && (
                    <button
                      type="button"
                      onClick={() => { setPin(""); setPinError(null); setIsPinLocked(true); }}
                      className="text-xs font-medium text-meristem-green underline underline-offset-2 hover:text-meristem-green/80 dark:text-dark-green-200"
                    >
                      Verify with SmartSelfie™ instead
                    </button>
                  )}
                </div>
              )}

              <Button
                onClick={handleVerify}
                disabled={pin.length !== PIN_LENGTH || verifyPin.isPending}
                className="w-full rounded-xl bg-dark-750 py-3.5 text-sm font-normal text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-meristem-grey-175 dark:text-dark-800 dark:hover:bg-dark-200"
              >
                {verifyPin.isPending ? "Verifying..." : "Verify"}
              </Button>
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
