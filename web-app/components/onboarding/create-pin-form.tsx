"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldContent, FieldGroup } from "@/components/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";
import { SuccessModal } from "@/components/ui/success-modal";
import { useCreatePin } from "@/hooks/use-auth";
import { useAuthStore } from "@/store";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

const PIN_LENGTH = 4;

const INVALID_PATTERNS = [
  "0123", "1234", "2345", "3456", "4567", "5678", "6789",
  "7890", "0987", "9876", "8765", "7654", "6543", "5432",
  "4321", "3210",
];

function hasRepeatingDigits(pin: string): boolean {
  return /(.)\1/.test(pin);
}

function hasConsecutiveSequence(pin: string): boolean {
  return INVALID_PATTERNS.includes(pin);
}

function validatePin(pin: string): string | null {
  if (hasRepeatingDigits(pin)) {
    return "PIN must not contain repeating numbers";
  }
  if (hasConsecutiveSequence(pin)) {
    return "PIN must not contain consecutive numbers";
  }
  return null;
}

type Step = "create" | "confirm";

export function CreatePinForm() {
  const router = useRouter();
  const { setUser, user } = useAuthStore();
  const { mutate: createPin, isPending } = useCreatePin();

  const [step, setStep] = useState<Step>("create");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const isCreateStep = step === "create";
  const currentPin = isCreateStep ? pin : confirmPin;
  const isPinComplete = currentPin.length === PIN_LENGTH;

  const handlePinChange = useCallback(
    (value: string) => {
      setPinError(null);
      if (isCreateStep) {
        setPin(value);
      } else {
        setConfirmPin(value);
      }
    },
    [isCreateStep]
  );

  const handleCreateStep = () => {
    const error = validatePin(pin);
    if (error) {
      setPinError(error);
      return;
    }
    setPinError(null);
    setStep("confirm");
  };

  const handleConfirmStep = () => {
    if (confirmPin !== pin) {
      setPinError("PINs do not match. Please try again.");
      setConfirmPin("");
      return;
    }

    createPin(
      {
        newPin: pin,
        oldPin: pin,
        isNew: 0,
      },
      {
        onSuccess: (response) => {
          if (user) {
            setUser({ ...user, pinSet: true });
          }
          setSuccessMessage(response.data.message);
          setShowSuccessModal(true);
        },
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPinComplete) return;

    if (isCreateStep) {
      handleCreateStep();
    } else {
      handleConfirmStep();
    }
  };

  const handleBack = () => {
    setStep("create");
    setConfirmPin("");
    setPinError(null);
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <h1 className="text-xl sm:text-2xl font-medium text-meristem-grey-650 dark:text-dark-50">
              {isCreateStep ? "Create Security PIN" : "Confirm Security PIN"}
            </h1>
            <p className="mt-1 text-xs sm:text-sm font-normal text-meristem-grey-425 dark:text-meristem-grey-300">
              {isCreateStep
                ? "Register a 4-digit PIN code to protect your account"
                : "Almost done! Re-enter your PIN to confirm"}
            </p>
          </div>

          <FieldGroup>
            <Field>
              <FieldContent>
                  <div className="flex justify-center">
                    <InputOTP
                      maxLength={PIN_LENGTH}
                      value={currentPin}
                      onChange={handlePinChange}
                      inputMode="numeric"
                      pattern="[0-9]*"
                    >
                      <InputOTPGroup>
                        {Array.from({ length: PIN_LENGTH }).map((_, i) => (
                          <InputOTPSlot key={i} index={i} className="h-[60px] w-[60px] sm:h-[80px] sm:w-[80px]" />
                        ))}
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                  {pinError && (
                    <p className="mt-2 text-center text-sm text-mcl-red-350">
                      {pinError}
                    </p>
                  )}
              </FieldContent>
            </Field>

            <div className="flex flex-col gap-3">
              <Button
                type="submit"
                className="mt-2 w-full rounded-md bg-meristem-green text-sm font-medium text-white hover:bg-meristem-green/90 disabled:bg-meristem-grey-200 dark:bg-dark-green-200 dark:text-white dark:hover:bg-dark-green-200/90 dark:disabled:bg-dark-350 disabled:opacity-100 h-12"
                disabled={isPending || !isPinComplete}
              >
                {isPending ? (
                  <>
                    <Spinner className="size-4" />
                    Creating PIN...
                  </>
                ) : isCreateStep ? (
                  "Confirm PIN"
                ) : (
                  "Create PIN"
                )}
              </Button>

              {!isCreateStep && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="text-sm font-medium text-meristem-green hover:underline dark:text-dark-green-200"
                >
                  Go back
                </button>
              )}
            </div>
          </FieldGroup>
        </form>

      <SuccessModal
        open={showSuccessModal}
        title="Congratulations"
        description={
          successMessage || "Your security PIN has been created successfully."
        }
        onContinue={() => {
          setShowSuccessModal(false);
          router.push("/landing");
        }}
      />
    </>
  );
}
