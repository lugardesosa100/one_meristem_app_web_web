"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { useVerifyPin, useAuth } from "@/hooks/use-auth";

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
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-left text-meristem-grey-650 text-base font-normal">
            Enter Security PIN
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center gap-6 py-2">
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
            className="w-full rounded-md bg-dark-750 py-3 text-sm font-medium text-white hover:bg-msbl-green-75/90 disabled:bg-meristem-grey-175"
          >
            {verifyPin.isPending ? "Verifying..." : "Verify"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
