"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { authApi } from "@/lib/api/auth";
import { handleApiError } from "@/lib/axios";
import { useUnlockAccount } from "@/hooks/use-auth";
import { toast } from "sonner";
// SmileIdentity global is declared in components/smileid/index.tsx and shared across the project

interface AccountLockedSelfieProps {
  email: string;
  onSuccess: () => void;
  onCancel: () => void;
}

type Step = "ready" | "loading" | "verifying";

function AccountLockedSelfieInner({ email, onSuccess, onCancel }: AccountLockedSelfieProps) {
  const [step, setStep] = useState<Step>("ready");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { mutate: unlockAccount } = useUnlockAccount();

  // Load the SmileID CDN script — same as the onboarding SmileID component
  useEffect(() => {
    const cdnUrl = process.env.NEXT_PUBLIC_SMILE_ID_CDN_URL || "";

    const load = () => {
      if (typeof window.SmileIdentity === "function") return;
      if (document.querySelector(`script[src="${cdnUrl}"]`)) return;

      const script = document.createElement("script");
      script.src = cdnUrl;
      script.async = true;
      script.onerror = () => {
        toast.error("Failed to load verification service. Please refresh and try again.");
      };
      document.head.appendChild(script);
    };

    load();

    const retry = setTimeout(() => {
      if (typeof window.SmileIdentity !== "function") load();
    }, 1000);

    return () => clearTimeout(retry);
  }, []);

  const handleStartVerification = async () => {
    if (typeof window.SmileIdentity !== "function") {
      toast.error("Verification service not loaded. Please refresh the page.");
      return;
    }

    setErrorMessage(null);
    setStep("loading");

    try {
      const tokenResponse = await authApi.getSmileIdSelfieToken({
        smileProduct: "AUTHENTICATION",
        email,
      });

      if (!tokenResponse.data.status) {
        throw new Error("Failed to get verification token. Please try again.");
      }

      const { token, userId } = tokenResponse.data;

      const timeoutId = setTimeout(() => {
        setStep("ready");
        toast.error("Verification session timed out. Please try again.");
      }, 120_000);

      window.SmileIdentity({
        token,
        product: "authentication",
        callback_url: process.env.NEXT_PUBLIC_SMILE_ID_CALLBACK_URL ?? "",
        environment: process.env.NEXT_PUBLIC_SMILE_ID_ENVIRONMENT || "sandbox",
        partner_details: {
          partner_id: process.env.NEXT_PUBLIC_SMILE_ID_PARTNER_ID ?? "",
          name: "One Meristem",
          logo_url: process.env.NEXT_PUBLIC_SMILE_ID_LOGO_URL ?? "",
          policy_url: process.env.NEXT_PUBLIC_SMILE_ID_POLICY_URL ?? "",
          theme_color: "#19191B",
        },
        partner_params: {
          sandbox_result: "0",
          user_id: userId,
          user_email: email,
        },
        onSuccess: (result) => {
          clearTimeout(timeoutId);
          setStep("verifying");

          // SmileID uploads images directly to its servers; the backend receives
          // the authentication result via the callback_url. We notify our backend
          // to complete the unlock process.
          const images = result?.images ?? [];

          unlockAccount(
            {
              statusType: "PIN",
              smartSelfieRequest: {
                email,
                images,
                sandboxResult:
                  process.env.NEXT_PUBLIC_SMILE_ID_ENVIRONMENT === "sandbox" ? "0" : "",
              },
            },
            {
              onSuccess: (response) => {
                if (response.data.success) {
                  toast.success("Account unlocked successfully.");
                  onSuccess();
                } else {
                  const msg = response.data.message || "Verification failed. Please try again.";
                  setErrorMessage(msg);
                  toast.error(msg);
                  setStep("ready");
                }
              },
              onError: (error) => {
                const apiError = handleApiError(error);
                const msg = apiError.message || "Something went wrong. Please try again.";
                setErrorMessage(msg);
                toast.error(msg);
                setStep("ready");
              },
            }
          );
        },
        onClose: () => {
          clearTimeout(timeoutId);
          setStep("ready");
        },
        onError: (err) => {
          clearTimeout(timeoutId);
          console.error("SmileID onError:", JSON.stringify(err));
          const errAny = err as unknown as Record<string, string> | string;
          const msg =
            (typeof errAny === "string" ? errAny : null) ??
            err?.message ??
            (typeof errAny === "object" ? errAny?.error : null) ??
            "SmileID verification failed. Please try again.";
          setErrorMessage(msg);
          toast.error(msg);
          setStep("ready");
        },
      });
    } catch (error) {
      const apiError = handleApiError(error);
      const msg = apiError.message || "Failed to start verification. Please try again.";
      setErrorMessage(msg);
      toast.error(msg);
      setStep("ready");
    }
  };

  const isLoading = step === "loading";
  const isVerifying = step === "verifying";
  const isBusy = isLoading || isVerifying;

  return (
    <div className="flex flex-col gap-5">
      <div className="space-y-1 text-center">
        <h2 className="text-xl font-medium text-meristem-grey-700 dark:text-dark-50">
          SmartSelfie™ Authentication
        </h2>
        <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
          Verify your identity with a selfie to unlock your security PIN
        </p>
      </div>

      {errorMessage && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 dark:border-red-900/40 dark:bg-red-950/30">
          <p className="text-sm text-red-700 dark:text-red-400">{errorMessage}</p>
        </div>
      )}

      {isBusy && (
        <div className="flex flex-col items-center gap-3 py-4">
          <Spinner className="size-7" />
          <p className="text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
            {isLoading ? "Opening SmileID camera…" : "Verifying your identity…"}
          </p>
        </div>
      )}

      {!isBusy && (
        <div className="rounded-xl border border-meristem-grey-100 bg-meristem-grey-50 p-4 dark:border-dark-350 dark:bg-dark-450">
          <p className="mb-3 text-sm font-medium text-meristem-grey-600 dark:text-dark-100">
            How it works
          </p>
          <ol className="space-y-2">
            {[
              "Click the button below to open the SmileID camera",
              "Follow the on-screen guide to position your face",
              "SmileID captures and verifies your selfie",
              "Your security PIN is unlocked if verification passes",
            ].map((text, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-meristem-grey-500 dark:text-meristem-grey-300"
              >
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-meristem-green/10 text-xs font-semibold text-meristem-green dark:bg-dark-green-200/10 dark:text-dark-green-200">
                  {i + 1}
                </span>
                {text}
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="flex flex-col gap-2">
        {!isVerifying && (
          <Button
            type="button"
            className="w-full"
            onClick={handleStartVerification}
            disabled={isBusy}
          >
            {isLoading ? (
              <>
                <Spinner className="size-4" />
                Starting SmileID…
              </>
            ) : (
              "Start SmartSelfie™ Verification"
            )}
          </Button>
        )}

        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={onCancel}
          disabled={isBusy}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}

const AccountLockedSelfie = dynamic(() => Promise.resolve(AccountLockedSelfieInner), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center py-8">
      <Spinner className="size-8" />
    </div>
  ),
});

export { AccountLockedSelfie };
