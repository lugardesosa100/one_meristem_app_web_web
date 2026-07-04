"use client";

import { useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useSendOtp, useVerifyOtp } from "@/hooks/use-auth";
import { useAuth } from "@/hooks/use-auth";
import { useAuthStore } from "@/store";
import { MessageMedium, OtpType } from "@/lib/enums";
import { cn } from "@/lib/utils";

const OTP_LENGTH = 4;

function maskPhoneNumber(phone: string): string {
  if (phone.length <= 7) return phone;
  const visibleStart = phone.slice(0, phone.startsWith("+") ? 4 : 3);
  const visibleEnd = phone.slice(-3);
  const maskedLength = Math.max(phone.length - visibleStart.length - visibleEnd.length, 3);
  return `${visibleStart}${"*".repeat(maskedLength)}${visibleEnd}`;
}

interface PhoneVerificationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function PhoneVerificationModal({
  open,
  onOpenChange,
  onSuccess,
}: PhoneVerificationModalProps) {
  const { user } = useAuth();
  const setUser = useAuthStore((state) => state.setUser);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [codeSent, setCodeSent] = useState(false);

  const sendOtp = useSendOtp(OtpType.ONBOARDING_VERIFICATION, MessageMedium.SMS);
  const verifyOtp = useVerifyOtp(OtpType.ONBOARDING_VERIFICATION);

  const phoneNumber = user?.phoneNumber ?? "";
  const maskedPhoneNumber = phoneNumber ? maskPhoneNumber(phoneNumber) : "";

  function handleOpenChange(value: boolean) {
    if (!value) {
      setOtp("");
      setOtpError(null);
      setCodeSent(false);
    }
    onOpenChange(value);
  }

  function handleSendCode() {
    if (!phoneNumber) {
      setOtpError("No phone number found on your account.");
      return;
    }

    sendOtp.mutate(
      { recipient: phoneNumber },
      { onSuccess: () => setCodeSent(true) }
    );
  }

  function handleOtpChange(value: string) {
    setOtp(value);
    setOtpError(null);
  }

  function handleVerify() {
    if (otp.length !== OTP_LENGTH || !phoneNumber) return;

    verifyOtp.mutate(
      { otp, recipient: phoneNumber, messageMedium: MessageMedium.SMS },
      {
        onSuccess: () => {
          setOtp("");
          setOtpError(null);
          if (user) {
            setUser({ ...user, phoneNumberVerified: true });
          }
          handleOpenChange(false);
          onSuccess?.();
        },
        onError: () => {
          setOtp("");
          setOtpError("Incorrect code. Please try again.");
        },
      }
    );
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
              Verify Phone Number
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

          {!codeSent ? (
            <div className="mt-6 flex flex-col items-center gap-6">
              <p className="text-center text-sm text-meristem-grey-500 dark:text-meristem-grey-300">
                We&apos;ll send a one-time code to {maskedPhoneNumber || "your registered phone number"}{" "}
                to confirm it&apos;s yours.
              </p>

              {otpError && <p className="text-center text-sm text-error">{otpError}</p>}

              <Button
                onClick={handleSendCode}
                disabled={sendOtp.isPending || !phoneNumber}
                className="w-full rounded-xl bg-dark-750 py-3.5 text-sm font-normal text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-meristem-grey-175 dark:text-dark-800 dark:hover:bg-dark-200"
              >
                {sendOtp.isPending ? (
                  <>
                    <Spinner className="size-4" />
                    Sending...
                  </>
                ) : (
                  "Send Code"
                )}
              </Button>
            </div>
          ) : (
            <div className="mt-6 flex flex-col items-center gap-6">
              <p className="text-center text-sm text-meristem-grey-500 dark:text-meristem-grey-300">
                Enter the {OTP_LENGTH}-digit code sent to {maskedPhoneNumber}.
              </p>

              <InputOTP
                maxLength={OTP_LENGTH}
                value={otp}
                onChange={handleOtpChange}
                disabled={verifyOtp.isPending}
              >
                <InputOTPGroup>
                  {Array.from({ length: OTP_LENGTH }).map((_, i) => (
                    <InputOTPSlot
                      key={i}
                      index={i}
                      className="h-14 w-14 sm:h-[72px] sm:w-[72px]"
                      aria-invalid={!!otpError}
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>

              {otpError && <p className="text-center text-sm text-error">{otpError}</p>}

              <p className="text-center text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
                Didn&apos;t get a code?{" "}
                <button
                  type="button"
                  onClick={handleSendCode}
                  disabled={sendOtp.isPending}
                  className="font-medium text-meristem-green hover:underline dark:text-dark-green-200 disabled:opacity-50"
                >
                  {sendOtp.isPending ? "Resending..." : "Resend"}
                </button>
              </p>

              <Button
                onClick={handleVerify}
                disabled={otp.length !== OTP_LENGTH || verifyOtp.isPending}
                className="w-full rounded-xl bg-dark-750 py-3.5 text-sm font-normal text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-meristem-grey-175 dark:text-dark-800 dark:hover:bg-dark-200"
              >
                {verifyOtp.isPending ? (
                  <>
                    <Spinner className="size-4" />
                    Verifying...
                  </>
                ) : (
                  "Verify"
                )}
              </Button>
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
