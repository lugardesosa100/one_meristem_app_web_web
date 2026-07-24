"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { PageBackHeader } from "@/components/dashboard/offers/page-back-header";
import { SecurityStepVerifier } from "@/components/dashboard/security/security-step-verifier";
import { useUser } from "@/hooks/use-user";
import { useCreatePin } from "@/hooks/use-auth";
import { useStartSecurityProcess } from "@/hooks/use-security";
import type { PinRequest, SecurityStep } from "@/lib/types/security";
import { handleApiError } from "@/lib/axios";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";

const PIN_LENGTH = 4;

function getSubsidiaryPrefix(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl";
  if (pathname?.startsWith("/trustees")) return "/trustees";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl";
  return "/mwml";
}

type Step = "create" | "verify" | "success";

export function ChangePinContent() {
  const router = useRouter();
  const pathname = usePathname();
  const prefix = getSubsidiaryPrefix(pathname);
  const { user } = useUser();
  const createPin = useCreatePin();
  const { mutate: startSecurityProcess, isPending: isStartingProcess } = useStartSecurityProcess();

  const hasExistingPin = !!user?.pinSet;
  const [step, setStep] = useState<Step>("create");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [securityChangeId, setSecurityChangeId] = useState<number | null>(null);
  const [requiredSteps, setRequiredSteps] = useState<SecurityStep[]>([]);
  const [pinRequest, setPinRequest] = useState<PinRequest | null>(null);

  const handleCreate = () => {
    if (newPin.length !== PIN_LENGTH || confirmPin.length !== PIN_LENGTH) return;
    if (newPin !== confirmPin) {
      setError("PINs do not match. Please try again.");
      return;
    }
    if (["1234", "0000", "1111", "4321"].includes(newPin)) {
      setError("Avoid using easy-to-guess PINs like 1234 or 0000.");
      return;
    }
    setError(null);

    if (!hasExistingPin) {
      // First-time PIN creation has nothing to protect yet — skip the multi-factor security flow.
      createPin.mutate({ newPin, oldPin: "", isNew: 1 }, { onSuccess: () => setStep("success") });
      return;
    }

    setPinRequest({ newPin, isNew: 0 });
    startSecurityProcess(
      { securityType: "PIN_UPDATE" },
      {
        onSuccess: (response) => {
          setSecurityChangeId(response.data.id);
          setRequiredSteps(response.data.requiredSteps?.steps ?? []);
          setStep("verify");
        },
        onError: (error) => {
          setError(handleApiError(error).message);
        },
      }
    );
  };

  return (
    <motion.div
      className="mx-auto w-full max-w-md space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      {step !== "success" && (
        <motion.div variants={contentFadeIn}>
          <PageBackHeader title="Change PIN" fallbackHref={`${prefix}/settings`} />
        </motion.div>
      )}

      {step === "verify" && securityChangeId && (
        <SecurityStepVerifier
          securityChangeId={securityChangeId}
          steps={requiredSteps}
          email={user?.email ?? ""}
          finalPayload={pinRequest ? { pinRequest } : undefined}
          onStepVerified={(type, input) => {
            if (type === "PIN") {
              setPinRequest((prev) => (prev ? { ...prev, oldPin: input } : prev));
            }
          }}
          onForgotPin={() => router.push(`${prefix}/profile/reset-pin`)}
          onComplete={() => setStep("success")}
          onCancel={() => setStep("create")}
        />
      )}

      {step !== "success" && (
        <motion.div variants={contentFadeIn} className="space-y-6">
          <div>
            <h2 className="text-base font-semibold text-meristem-grey-700 dark:text-white">Create a Secure PIN</h2>
            <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">
              Set up a 4-digit PIN to protect your account and authorize transactions.
            </p>
          </div>

          <div className="space-y-2">
            <InputOTP maxLength={PIN_LENGTH} value={newPin} onChange={setNewPin}>
              <InputOTPGroup>
                {Array.from({ length: PIN_LENGTH }).map((_, i) => (
                  <InputOTPSlot key={i} index={i} className="h-14 w-14" />
                ))}
              </InputOTPGroup>
            </InputOTP>
            <p className="text-xs text-error">Avoid using easy-to-guess PINs like 1234 or 0000.</p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-meristem-grey-600 dark:text-dark-200">Confirm your PIN</p>
            <InputOTP maxLength={PIN_LENGTH} value={confirmPin} onChange={setConfirmPin}>
              <InputOTPGroup>
                {Array.from({ length: PIN_LENGTH }).map((_, i) => (
                  <InputOTPSlot key={i} index={i} className="h-14 w-14" />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>

          {error && <p className="text-sm text-error">{error}</p>}

          <Button
            type="button"
            disabled={
              newPin.length !== PIN_LENGTH ||
              confirmPin.length !== PIN_LENGTH ||
              createPin.isPending ||
              isStartingProcess
            }
            onClick={handleCreate}
            className="h-12 w-full rounded-lg bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 disabled:opacity-50 dark:bg-dark-500 dark:hover:bg-dark-400"
          >
            {createPin.isPending || isStartingProcess ? "Saving..." : "Continue"}
          </Button>
        </motion.div>
      )}

      {step === "success" && (
        <motion.div variants={contentFadeIn} className="flex flex-col items-center px-2 py-4 text-center">
          <div className="flex size-[70px] items-center justify-center rounded-full bg-msbl-green-25 dark:bg-msbl-green/10">
            <CheckCircle2 className="size-8 text-msbl-green-750 dark:text-msbl-green" strokeWidth={2.5} />
          </div>
          <h2 className="mt-5 text-lg font-semibold text-meristem-grey-700 dark:text-white">PIN Set Successfully!</h2>
          <p className="mt-1.5 text-sm text-meristem-grey-400 dark:text-dark-200">
            Your PIN has been created. You&apos;ll use it to secure your transactions.
          </p>
          <Button
            onClick={() => router.push(`${prefix}/settings`)}
            className="mt-6 h-12 w-full rounded-full bg-meristem-grey-700 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
          >
            Go to Dashboard
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}
