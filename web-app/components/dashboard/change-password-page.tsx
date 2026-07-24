"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldContent, FieldGroup, FieldLabel, FieldError } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { Spinner } from "@/components/ui/spinner";
import { SecurityStepVerifier } from "@/components/dashboard/security/security-step-verifier";
import { useUser } from "@/hooks/use-user";
import { useStartSecurityProcess } from "@/hooks/use-security";
import type { SecurityStep, UpdatePasswordRequest } from "@/lib/types/security";
import { handleApiError } from "@/lib/axios";

/** Mirrors the backend's SetPasswordRequest / password-reset special-char allowlist. */
const PASSWORD_SPECIAL_CHARS = ["@", "#", "$", "%", "^", "&", "+", "=", "(", ")", "'"] as const;
const PASSWORD_SPECIAL_CHARS_LABEL = PASSWORD_SPECIAL_CHARS.join(" ");
const PASSWORD_SPECIAL_CHAR_REGEX = /[@#$%^&+='()]/;
const PASSWORD_ALLOWED_CHAR_REGEX = /^[A-Za-z0-9@#$%^&+='()]*$/;

type PasswordStrength = "weak" | "medium" | "strong";

function getPasswordStrength(password: string): { strength: PasswordStrength; score: number } {
  if (!password) return { strength: "weak", score: 0 };

  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (PASSWORD_SPECIAL_CHAR_REGEX.test(password)) score++;

  if (score <= 1) return { strength: "weak", score: 1 };
  if (score <= 3) return { strength: "medium", score: 2 };
  return { strength: "strong", score: 3 };
}

function PasswordStrengthBar({ password }: { password: string }) {
  const { strength, score } = getPasswordStrength(password);

  const colorMap: Record<PasswordStrength, string> = {
    weak: "bg-mcl-red-350",
    medium: "bg-warning",
    strong: "bg-meristem-green dark:bg-dark-green-200",
  };

  return (
    <div className="flex gap-1.5">
      {[1, 2, 3].map((segment) => (
        <div
          key={segment}
          className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
            segment <= score ? colorMap[strength] : "bg-meristem-grey-100 dark:bg-dark-350"
          }`}
        />
      ))}
    </div>
  );
}

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "Password must be between 8-20 characters")
      .max(20, "Password must be between 8-20 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/\d/, "Password must contain at least one number")
      .regex(PASSWORD_SPECIAL_CHAR_REGEX, `Password must contain at least one of ${PASSWORD_SPECIAL_CHARS_LABEL}`)
      .regex(PASSWORD_ALLOWED_CHAR_REGEX, "Password contains a character that isn't allowed"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

const PASSWORD_CRITERIA: { label: string; test: (v: string) => boolean }[] = [
  { label: "Between 8-20 characters", test: (v) => v.length >= 8 && v.length <= 20 },
  { label: "1 upper case letter", test: (v) => /[A-Z]/.test(v) },
  { label: "1 or more numbers", test: (v) => /\d/.test(v) },
  {
    label: `At least one special character (${PASSWORD_SPECIAL_CHARS_LABEL})`,
    test: (v) => PASSWORD_SPECIAL_CHAR_REGEX.test(v),
  },
  {
    label: `Only allowed special characters (${PASSWORD_SPECIAL_CHARS_LABEL})`,
    test: (v) => PASSWORD_ALLOWED_CHAR_REGEX.test(v),
  },
];

type ChangePasswordStep = "form" | "verify";

export function ChangePasswordPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useUser();
  const email = user?.email ?? "";

  const [step, setStep] = useState<ChangePasswordStep>("form");
  const [securityChangeId, setSecurityChangeId] = useState<number | null>(null);
  const [requiredSteps, setRequiredSteps] = useState<SecurityStep[]>([]);
  const [updatePasswordRequest, setUpdatePasswordRequest] = useState<UpdatePasswordRequest | null>(null);

  const { mutate: startSecurityProcess, isPending: isStartingProcess } = useStartSecurityProcess();

  const backLink = pathname?.replace(/\/change-password$/, "") ?? "#";

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isValid },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onChange",
  });

  const newPassword = watch("newPassword") || "";

  const criteriaMet = useMemo(
    () => PASSWORD_CRITERIA.map((c) => c.test(newPassword)),
    [newPassword]
  );
  const allCriteriaMet = criteriaMet.every(Boolean);

  const onSubmit = (data: ChangePasswordValues) => {
    if (!allCriteriaMet) {
      setError("newPassword", { type: "manual", message: "Password does not meet all criteria" });
      return;
    }
    if (data.newPassword !== data.confirmPassword) {
      setError("confirmPassword", { type: "manual", message: "Passwords do not match" });
      return;
    }

    setUpdatePasswordRequest({ oldPassword: data.currentPassword, newPassword: data.newPassword });
    startSecurityProcess(
      { securityType: "CHANGE_PASSWORD" },
      {
        onSuccess: (response) => {
          setSecurityChangeId(response.data.id);
          setRequiredSteps(response.data.requiredSteps?.steps ?? []);
          setStep("verify");
        },
        onError: (error) => {
          setError("currentPassword", { type: "manual", message: handleApiError(error).message });
        },
      }
    );
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-meristem-grey-800 dark:text-dark-50">
            Change Password
          </h1>
          <p className="mt-1 text-sm font-light text-meristem-grey-425 dark:text-meristem-grey-300">
            {step === "form"
              ? "Create a strong password to keep your account secure."
              : "Confirm it's you before we apply your new password."}
          </p>
        </div>
        <Link
          href={backLink}
          className="text-sm font-medium text-meristem-grey-500 underline-offset-4 transition hover:text-meristem-grey-800 dark:text-meristem-grey-300 dark:hover:text-dark-50"
        >
          Back to profile
        </Link>
      </div>

      {step === "verify" && securityChangeId && (
        <SecurityStepVerifier
          securityChangeId={securityChangeId}
          steps={requiredSteps}
          email={email}
          finalPayload={updatePasswordRequest ? { updatePasswordRequest } : undefined}
          onComplete={(message) => {
            toast.success(message || "Password updated successfully");
            router.push(backLink);
          }}
          onCancel={() => setStep("form")}
        />
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="rounded-[32px] border border-meristem-grey-200 bg-white p-6 shadow-sm dark:border-dark-500 dark:bg-dark-800">
        <FieldGroup className="gap-6">
          <Field>
            <FieldLabel htmlFor="currentPassword">Old Password</FieldLabel>
            <FieldContent>
              <PasswordInput
                id="currentPassword"
                placeholder="Enter your old Password"
                aria-invalid={!!errors.currentPassword}
                {...register("currentPassword")}
              />
              <FieldError errors={[errors.currentPassword]} />
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel htmlFor="newPassword">New Password</FieldLabel>
            <FieldContent>
              <PasswordInput
                id="newPassword"
                placeholder="Enter your new Password"
                aria-invalid={!!errors.newPassword}
                {...register("newPassword")}
              />
              <div className="mt-3">
                <PasswordStrengthBar password={newPassword} />
              </div>
              <FieldError errors={[errors.newPassword]} />
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel htmlFor="confirmPassword">Confirm Password</FieldLabel>
            <FieldContent>
              <PasswordInput
                id="confirmPassword"
                placeholder="Re-enter your Password"
                aria-invalid={!!errors.confirmPassword}
                {...register("confirmPassword")}
              />
              <FieldError errors={[errors.confirmPassword]} />
            </FieldContent>
          </Field>

          <div className="rounded-2xl bg-meristem-grey-50 p-4 text-xs leading-6 text-meristem-grey-600 dark:bg-dark-700 dark:text-meristem-grey-300">
            <ul className="space-y-1.5">
              {PASSWORD_CRITERIA.map((criterion, index) => {
                const met = criteriaMet[index];
                return (
                  <li key={criterion.label} className="flex items-center gap-2">
                    <span
                      className={`flex size-4 shrink-0 items-center justify-center rounded-full ${
                        met
                          ? "bg-meristem-green text-white dark:bg-dark-green-200"
                          : "bg-meristem-grey-150 text-transparent dark:bg-dark-400"
                      }`}
                    >
                      <Check className="size-3" />
                    </span>
                    <span className={met ? "text-meristem-grey-700 dark:text-dark-50" : ""}>
                      {criterion.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <Button type="submit" className="w-full mt-2" disabled={isStartingProcess || !isValid}>
            {isStartingProcess ? (
              <>
                <Spinner className="size-4" />
                Continuing...
              </>
            ) : (
              "Continue"
            )}
          </Button>
        </FieldGroup>
      </form>
    </div>
  );
}

