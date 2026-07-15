"use client";

import { useState } from "react";
import { ArrowLeft, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/ui/form-select";

const cscsOptions = [
  { id: "yes", name: "Yes" },
  { id: "no", name: "No" },
];

const chnOptions = [
  { id: "chn1", name: "CHN 001" },
  { id: "chn2", name: "CHN 002" },
  { id: "chn3", name: "CHN 003" },
];

interface MsblAccountSetupProps {
  onBack: () => void;
  onContinue: () => void;
}

export function MsblAccountSetup({ onBack, onContinue }: MsblAccountSetupProps) {
  const [cscsAccount, setCscsAccount] = useState("");
  const [chn, setChn] = useState("");
  const [interestPreference, setInterestPreference] = useState<
    "allow" | "exclude" | null
  >(null);

  const isFormValid = cscsAccount && chn && interestPreference;

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-2xl flex-col bg-white px-5 py-8 dark:bg-dark-750 sm:px-10 sm:py-12">
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <button
          onClick={onBack}
          className="flex size-9 items-center justify-center rounded-full text-meristem-grey-650 transition-colors hover:bg-neutral-100 dark:text-meristem-grey-300 dark:hover:bg-dark-700"
        >
          <ArrowLeft className="size-5" />
        </button>
        <h1 className="text-xl font-semibold text-meristem-grey-650 dark:text-white">
          Setup Account
        </h1>
      </div>

      {/* Info banner */}
      <div className="mb-8 flex items-start gap-3 rounded-lg bg-neutral-50 px-4 py-3.5 dark:bg-dark-700">
        <Info className="mt-0.5 size-4 shrink-0 text-meristem-grey-400" />
        <p className="text-xs leading-relaxed text-meristem-grey-400 dark:text-meristem-grey-300 sm:text-sm">
          Provide your CSCS account details if you already have one so we can
          link it to your Meristem stockbroking account
        </p>
      </div>

      {/* Account Details label */}
      <p className="mb-6 text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
        Account Details
      </p>

      {/* Form fields */}
      <div className="flex flex-col gap-6">
        {/* CSCS Account */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-light text-meristem-grey-650 dark:text-meristem-grey-200">
            Do you have a CSCS Account?
            <span className="text-red-500">*</span>
          </label>
          <FormSelect
            value={cscsAccount}
            onValueChange={setCscsAccount}
            options={cscsOptions}
            placeholder="Select Option"
            className="h-12 w-full rounded-lg border-neutral-200 dark:border-meristem-grey-700"
          />
        </div>

        {/* CHN */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-light text-meristem-grey-650 dark:text-meristem-grey-200">
            CHN
            <span className="text-red-500">*</span>
          </label>
          <FormSelect
            value={chn}
            onValueChange={setChn}
            options={chnOptions}
            placeholder="Select Option"
            className="h-12 w-full rounded-lg border-neutral-200 dark:border-meristem-grey-700"
          />
        </div>

        {/* Interest preference */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-1.5">
            <label className="text-sm font-light text-meristem-grey-650 dark:text-meristem-grey-200">
              Do you want investments with interest?
              <span className="text-red-500">*</span>
            </label>
            <Info color="#16A34A" className="size-4" />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => setInterestPreference("allow")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-3.5 text-sm transition-colors ${
                interestPreference === "allow"
                  ? "border-meristem-grey-425 bg-neutral-50 text-meristem-grey-425 dark:bg-dark-700"
                  : "border-neutral-200 text-meristem-grey-400 hover:border-neutral-300 dark:border-meristem-grey-700 dark:text-meristem-grey-300 dark:hover:border-meristem-grey-600"
              }`}
            >
              <div
                className={`flex size-5 items-center justify-center rounded-full border ${
                  interestPreference === "allow"
                    ? "border-meristem-grey-425"
                    : "border-neutral-300 dark:border-meristem-grey-600"
                }`}
              >
                {interestPreference === "allow" && (
                  <svg
                    className="size-3 text-meristem-grey-425"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>
              Yes, Allow Interest
            </button>
            <button
              onClick={() => setInterestPreference("exclude")}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-3.5 text-sm transition-colors ${
                interestPreference === "exclude"
                  ? "border-meristem-grey-425 bg-neutral-50 text-meristem-grey-425 dark:bg-dark-700"
                  : "border-neutral-200 text-meristem-grey-400 hover:border-neutral-300 dark:border-meristem-grey-700 dark:text-meristem-grey-300 dark:hover:border-meristem-grey-600"
              }`}
            >
              <div
                className={`flex size-5 items-center justify-center rounded-full border ${
                  interestPreference === "exclude"
                    ? "border-meristem-grey-425"
                    : "border-neutral-300 dark:border-meristem-grey-600"
                }`}
              >
                {interestPreference === "exclude" && (
                  <svg
                    className="size-3 text-meristem-grey-425"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>
              No, Exclude Interest
            </button>
          </div>
        </div>
      </div>

      {/* Continue button */}
      <div className="mt-auto pt-10">
        <Button
          onClick={onContinue}
          disabled={!isFormValid}
          className="h-12 w-full rounded-lg bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 disabled:bg-meristem-grey-175 disabled:text-meristem-grey-400 disabled:opacity-100 dark:bg-white dark:text-dark-750 dark:hover:bg-white/90 dark:disabled:bg-meristem-grey-700 dark:disabled:text-meristem-grey-400"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
