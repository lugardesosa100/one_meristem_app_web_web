"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { SignupConsent } from "@/store";

interface SignupPermissionsConsentModalProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  onContinue: (consent: SignupConsent) => void;
}

const checkboxClassName =
  "size-5 shrink-0 rounded-[4px] border-meristem-grey-300 bg-transparent data-[state=checked]:bg-transparent data-[state=checked]:border-[#292C33] data-[state=checked]:text-[#292C33] dark:data-[state=checked]:bg-transparent";

const cardBase =
  "flex w-full items-center gap-4 rounded-lg border p-4 text-left transition-colors";

const dataSharingCopy = [
  "I consent to my details being shared within the Group for delivering integrated financial services, group-wide compliance and consolidated account management.",
  "I consent to my details being shared within the Group for the purpose of receiving information about relevant products, services, and offers from licensed subsidiaries.",
  "I consent to my details being shared within the Group for service improvement, internal analytics, product development, and customer experience enhancement.",
];

export function SignupPermissionsConsentModal({
  open,
  onOpenChange,
  onContinue,
}: SignupPermissionsConsentModalProps) {
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [dataConsent, setDataConsent] = useState([false, false, false]);

  const canContinue = privacyAccepted && termsAccepted;
  const allDataConsentChecked = dataConsent.every(Boolean);

  const toggleDataConsent = (index: number) => {
    setDataConsent((prev) => prev.map((v, i) => (i === index ? !v : v)));
  };

  const handleAcceptAll = () => {
    setDataConsent([true, true, true]);
  };

  const handleContinue = () => {
    if (!canContinue) return;
    onContinue({
      privacyAccepted,
      termsAccepted,
      dataSharing: dataConsent[0],
      marketingDataSharing: dataConsent[1],
      aiAndAnalyticsDataSharing: dataConsent[2],
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        className="sm:max-w-[640px] max-h-[90vh] overflow-y-auto p-0 gap-0 rounded-2xl"
      >
        <div className="p-6 pb-0">
          <DialogTitle className="text-2xl font-medium text-meristem-grey-700 dark:text-dark-50">
            Permissions &amp; Consent
          </DialogTitle>
          <p className="mt-2 text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
            Please review and allow the permissions needed for the One meristem App
          </p>
        </div>

        <div className="flex flex-col gap-4 p-6">
          {/* Privacy Notice */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => setPrivacyAccepted((v) => !v)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setPrivacyAccepted((v) => !v);
              }
            }}
            className={cn(
              cardBase,
              "cursor-pointer",
              privacyAccepted
                ? "border-[#19191B] dark:border-dark-50"
                : "border-[#ECECEE] hover:bg-meristem-grey-50 dark:border-dark-350 dark:hover:bg-dark-350"
            )}
          >
            <div className="flex-1">
              <p className="text-base font-medium text-meristem-grey-700 dark:text-dark-50">
                Privacy Notice
              </p>
              <p className="mt-0.5 text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                You must accept the Privacy Notice to continue
              </p>
              <Link
                href="/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block text-sm font-light text-meristem-green underline hover:no-underline dark:text-dark-green-200"
                onClick={(e) => e.stopPropagation()}
              >
                Read the Full Privacy Notice
              </Link>
            </div>
            <Checkbox
              checked={privacyAccepted}
              onCheckedChange={() => setPrivacyAccepted((v) => !v)}
              onClick={(e) => e.stopPropagation()}
              className={checkboxClassName}
            />
          </div>

          {/* Terms of Use */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => setTermsAccepted((v) => !v)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setTermsAccepted((v) => !v);
              }
            }}
            className={cn(
              cardBase,
              "cursor-pointer",
              termsAccepted
                ? "border-[#19191B] dark:border-dark-50"
                : "border-[#ECECEE] hover:bg-meristem-grey-50 dark:border-dark-350 dark:hover:bg-dark-350"
            )}
          >
            <div className="flex-1">
              <p className="text-base font-medium text-meristem-grey-700 dark:text-dark-50">
                Terms Of Use
              </p>
              <p className="mt-0.5 text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
                You must accept the Terms Of Use to continue
              </p>
              <Link
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block text-sm font-light text-meristem-green underline hover:no-underline dark:text-dark-green-200"
                onClick={(e) => e.stopPropagation()}
              >
                Read Terms of Use
              </Link>
            </div>
            <Checkbox
              checked={termsAccepted}
              onCheckedChange={() => setTermsAccepted((v) => !v)}
              onClick={(e) => e.stopPropagation()}
              className={checkboxClassName}
            />
          </div>

          {/* Data Sharing Consent Form */}
          <div className="rounded-lg border border-[#ECECEE] p-4 dark:border-dark-350">
            <div className="flex items-center justify-between gap-4">
              <p className="text-base font-medium text-meristem-grey-700 dark:text-dark-50">
                Data Sharing Consent Form
              </p>
              <button
                type="button"
                onClick={handleAcceptAll}
                disabled={allDataConsentChecked}
                className="shrink-0 text-sm font-light text-meristem-green underline hover:no-underline disabled:opacity-50 dark:text-dark-green-200"
              >
                Accept All
              </button>
            </div>

            <div className="mt-3 divide-y divide-[#ECECEE] border-t border-[#ECECEE] dark:divide-dark-350 dark:border-dark-350">
              {dataSharingCopy.map((copy, index) => (
                <div
                  key={copy}
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleDataConsent(index)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleDataConsent(index);
                    }
                  }}
                  className="flex cursor-pointer items-start justify-between gap-4 py-4"
                >
                  <p className="text-sm font-light text-meristem-grey-500 dark:text-meristem-grey-200 leading-relaxed">
                    {copy}
                  </p>
                  <Checkbox
                    checked={dataConsent[index]}
                    onCheckedChange={() => toggleDataConsent(index)}
                    onClick={(e) => e.stopPropagation()}
                    className={cn(checkboxClassName, "mt-0.5")}
                  />
                </div>
              ))}
            </div>

            <Link
              href="/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-sm font-light text-meristem-green underline hover:no-underline dark:text-dark-green-200"
            >
              Read details in Privacy Policy
            </Link>
          </div>
        </div>

        <div className="space-y-2 p-6 pt-0">
          <Button
            onClick={handleContinue}
            disabled={!canContinue}
            className="h-12 w-full rounded-md bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 disabled:bg-meristem-grey-200 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90 dark:disabled:bg-dark-350 disabled:opacity-100"
          >
            Continue
          </Button>
          <p className="text-center text-xs font-light text-error">
            * Terms of Use and Privacy Notice are required
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
