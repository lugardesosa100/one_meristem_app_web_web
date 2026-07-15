"use client";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { Spinner } from "@/components/ui/spinner";
import { SuccessModal } from "@/components/ui/success-modal";
import { useResetPassword, useSetPassword } from "@/hooks/use-auth";
import { PasswordSetType } from "@/lib/enums";
import { useAuthStore } from "@/store";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { AnimatedFormField } from "./animated-form";
import { staggerItem } from "./animation-variants";

const setPasswordSchema = z
  .object({
    password: z
      .string()
      .min(1, "Password is required")
      .min(8, "Password must be at least 8 characters")
      .max(20, "Password must be at most 20 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[0-9]/, "Password must contain at least one number")
      .regex(
        /[@#$%^&+=()']/, 
        "Password must contain at least one special character"
      ),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type SetPasswordFormValues = z.infer<typeof setPasswordSchema>;

type PasswordStrength = "weak" | "medium" | "strong";

function getPasswordStrength(password: string): { strength: PasswordStrength; score: number } {
  if (!password) return { strength: "weak", score: 0 };

  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[@#$%^&+=()']/.test(password)) score++;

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

  const activeColor = colorMap[strength];

  return (
    <div className="flex gap-1.5">
      {[1, 2, 3].map((segment) => (
        <div
          key={segment}
          className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
            segment <= score ? activeColor : "bg-meristem-grey-100 dark:bg-dark-350"
          }`}
        />
      ))}
    </div>
  );
}

function ConfirmPasswordBar({ password, confirmPassword }: { password: string; confirmPassword: string }) {
  const matches = confirmPassword.length > 0 && password === confirmPassword;
  const hasInput = confirmPassword.length > 0;

  const getColor = () => {
    if (!hasInput) return "bg-meristem-grey-100 dark:bg-dark-350";
    if (matches) return "bg-meristem-green dark:bg-dark-green-200";
    return "bg-mcl-red-350";
  };

  const color = getColor();

  return (
    <div className="flex gap-1.5">
      {[1, 2, 3].map((segment) => (
        <div
          key={segment}
          className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
            hasInput ? color : "bg-meristem-grey-100 dark:bg-dark-350"
          }`}
        />
      ))}
    </div>
  );
}

export function SetPasswordForm() {
  const router = useRouter();
  const { tempEmail, tempBvn, onboardingProcessKey, passwordFlowType, tempSubsidiaryId, signupConsent, signUpSubsidiary } = useAuthStore();
  const { mutate: setPassword, isPending: isSettingPassword } =
    useSetPassword();
  const { mutate: resetPassword, isPending: isResettingPassword } =
    useResetPassword();
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const isPending = isSettingPassword || isResettingPassword;
  const isForgotPasswordFlow = passwordFlowType === "forgot-password";
  const isJointAccountFlow = passwordFlowType === "joint-account";
  const isSecondaryJointAccountFlow = passwordFlowType === "secondary-joint-account";
  const isExistingCustomerFlow = passwordFlowType === "existing-customer";
  const postPasswordRedirectPath =
    isJointAccountFlow || isSecondaryJointAccountFlow ? "/sign-in?type=joint" : "/sign-in";

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SetPasswordFormValues>({
    resolver: zodResolver(setPasswordSchema),
  });

  const password = watch("password") || "";
  const confirmPassword = watch("confirmPassword") || "";

  const allRequirementsMet =
    password.length >= 8 &&
    password.length <= 20 &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[@#$%^&+=()']/.test(password);

  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
  const isFormValid = allRequirementsMet && passwordsMatch;

  const onSubmit = (data: SetPasswordFormValues) => {
    if (!tempEmail) {
      const errorMessage = isForgotPasswordFlow
        ? "Email not found. Please start the password reset process again."
        : isExistingCustomerFlow
          ? "Email not found. Please verify your account again."
          : "Email not found. Please sign up again.";
      const redirectPath = isForgotPasswordFlow
        ? "/forgot-password"
        : isExistingCustomerFlow
          ? "/existing-customer"
          : "/sign-up";

      toast.error(errorMessage);
      router.push(redirectPath);
      return;
    }

    if (isForgotPasswordFlow) {
      resetPassword(
        {
          recipient: tempEmail,
          password: data.password,
          confirmPassword: data.confirmPassword,
        },
        {
          onSuccess: () => {
            router.push("/sign-in");
          },
        }
      );
    } else {
      const passwordSetType = isExistingCustomerFlow
        ? PasswordSetType.EXISTING
        : isSecondaryJointAccountFlow
          ? PasswordSetType.SECONDARY
          : isJointAccountFlow
            ? PasswordSetType.PRIMARY
            : PasswordSetType.INDIVIDUAL;

      setPassword(
        {
          email: tempEmail,
          password: data.password,
          confirmPassword: data.confirmPassword,
          passwordSetType,
          ...(isExistingCustomerFlow && tempSubsidiaryId ? { subsidiaryId: tempSubsidiaryId } : {}),
          key: onboardingProcessKey ?? tempBvn ?? undefined,
          ...(isExistingCustomerFlow
            ? {
                dataSharing: signupConsent?.dataSharing ?? false,
                marketingDataSharing: signupConsent?.marketingDataSharing ?? false,
                aiAndAnalyticsDataSharing: signupConsent?.aiAndAnalyticsDataSharing ?? false,
                signUpSubsidiary,
              }
            : {}),
        },
        {
          onSuccess: (response) => {
            setSuccessMessage(response.data.message);
            setShowSuccessModal(true);
          },
        }
      );
    }
  };

  const fallbackDescription = isExistingCustomerFlow
    ? "Your password has been created successfully."
    : isSecondaryJointAccountFlow
      ? "Your account has been set up successfully. You can now sign in to access the joint account."
      : isJointAccountFlow
        ? "Your joint account has been successfully created. Both holders can now access and manage it."
        : "Your account has been successfully created. You can now access your dashboard.";

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="mb-6">
          <h1 className="text-2xl font-medium text-meristem-grey-650 dark:text-dark-50">
            {isForgotPasswordFlow ? "Set a New Password" : "Set your Password"}
          </h1>
          <p className="mt-1 text-sm font-light text-meristem-grey-425 dark:text-meristem-grey-300">
            Create a strong password to secure your account
          </p>
        </div>

        <FieldGroup className="gap-4">
          <AnimatedFormField>
            <Field>
              <FieldLabel
                htmlFor="password"
                className="text-meristem-grey-425 font-light dark:text-dark-200"
              >
                {isForgotPasswordFlow ? "New Password" : "Password"}
              </FieldLabel>
              <FieldContent>
                <PasswordInput
                  id="password"
                  placeholder="Enter your Password"
                  aria-invalid={!!errors.password}
                  {...register("password")}
                />
                {password && (
                  <div className="mt-1.5">
                    <PasswordStrengthBar password={password} />
                  </div>
                )}
                <p className="mt-1 text-xs font-light text-meristem-grey-275 dark:text-meristem-grey-300">
                  Use at least 8 characters and one of @ # $ % ^ & + = ( ) &apos;
                </p>
                <FieldError errors={[errors.password]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

          <AnimatedFormField>
            <Field>
              <FieldLabel
                htmlFor="confirmPassword"
                className="text-meristem-grey-425 font-light dark:text-dark-200"
              >
                Confirm Password
              </FieldLabel>
              <FieldContent>
                <PasswordInput
                  id="confirmPassword"
                  placeholder="Re-enter your password"
                  aria-invalid={!!errors.confirmPassword}
                  {...register("confirmPassword")}
                />
                {confirmPassword && (
                  <div className="mt-1.5">
                    <ConfirmPasswordBar password={password} confirmPassword={confirmPassword} />
                  </div>
                )}
                <FieldError errors={[errors.confirmPassword]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

          <motion.div variants={staggerItem}>
            <Button
              type="submit"
              className="mt-2 w-full rounded-md bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 disabled:bg-meristem-grey-200 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90 dark:disabled:bg-dark-350 disabled:opacity-100 h-12"
              disabled={isPending || !isFormValid}
            >
              {isPending ? (
                <>
                  <Spinner className="size-4" />
                  {isForgotPasswordFlow
                    ? "Resetting Password..."
                    : "Creating Password..."}
                </>
              ) : (
                "Create Password"
              )}
            </Button>
          </motion.div>
        </FieldGroup>
      </form>

      <SuccessModal
        open={showSuccessModal}
        title={isExistingCustomerFlow ? "Success!" : "Profile created! 🎉"}
        description={successMessage || fallbackDescription}
        buttonText={isExistingCustomerFlow ? "Continue" : "Continue"}
        onContinue={() => {
          setShowSuccessModal(false);
          router.push(postPasswordRedirectPath);
        }}
      />
    </>
  );
}
