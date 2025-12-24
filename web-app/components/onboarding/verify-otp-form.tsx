"use client";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import * as z from "zod";
import { AnimatedForm, AnimatedFormField } from "./animated-form";
import { motion, AnimatePresence } from "motion/react";
import { staggerItem } from "./animation-variants";
import { useRouter } from "next/navigation";
import {
  useVerifySignUpOtp,
  useSendSignUpOtp,
  useVerifyPasswordResetOtp,
  useSendPasswordResetOtp,
  useUpdateEmail,
} from "@/hooks/use-auth";
import { useAuthStore } from "@/store";
import { toast } from "sonner";
import { useState } from "react";
import { Mail, X, ArrowRight } from "lucide-react";

const otpSchema = z.object({
  otp: z.string().length(4, "Please enter the complete 4-digit code"),
});

const changeEmailSchema = z.object({
  newEmail: z.string().email("Please enter a valid email address"),
});

type OtpFormValues = z.infer<typeof otpSchema>;
type ChangeEmailFormValues = z.infer<typeof changeEmailSchema>;

export function VerifyOtpForm() {
  const router = useRouter();
  const { tempEmail, passwordFlowType } = useAuthStore();
  const [showChangeEmail, setShowChangeEmail] = useState(false);

  const isSignUpFlow = passwordFlowType === "signup";

  const { mutate: verifySignUpOtp, isPending: isVerifyingSignUp } =
    useVerifySignUpOtp();
  const { mutate: resendSignUpOtp, isPending: isResendingSignUp } =
    useSendSignUpOtp();
  const {
    mutate: verifyPasswordResetOtp,
    isPending: isVerifyingPasswordReset,
  } = useVerifyPasswordResetOtp();
  const {
    mutate: resendPasswordResetOtp,
    isPending: isResendingPasswordReset,
  } = useSendPasswordResetOtp();
  const { mutate: updateEmail, isPending: isUpdatingEmail } = useUpdateEmail();

  const isPending = isVerifyingSignUp || isVerifyingPasswordReset;
  const isResending = isResendingSignUp || isResendingPasswordReset;

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otp: "",
    },
  });

  const {
    register: registerEmail,
    handleSubmit: handleEmailSubmit,
    formState: { errors: emailErrors },
    reset: resetEmailForm,
  } = useForm<ChangeEmailFormValues>({
    resolver: zodResolver(changeEmailSchema),
    defaultValues: {
      newEmail: "",
    },
  });

  const otp = watch("otp") || "";
  const isOtpComplete = otp.length === 4;

  const getRedirectPath = () => {
    if (!tempEmail) {
      return isSignUpFlow ? "/sign-up" : "/forgot-password";
    }
    return isSignUpFlow ? "/sign-up" : "/forgot-password";
  };

  const onSubmit = (data: OtpFormValues) => {
    if (!tempEmail) {
      const errorMessage = isSignUpFlow
        ? "Email not found. Please sign up again."
        : "Email not found. Please start the password reset process again.";
      toast.error(errorMessage);
      router.push(getRedirectPath());
      return;
    }

    const verifyFn = isSignUpFlow ? verifySignUpOtp : verifyPasswordResetOtp;

    verifyFn(
      {
        otp: data.otp,
        recipient: tempEmail,
      },
      {
        onSuccess: () => {
          setTimeout(() => {
            router.push("/set-password");
          }, 100);
        },
      }
    );
  };

  const handleResend = (e: React.MouseEvent) => {
    e.preventDefault();

    if (!tempEmail) {
      const errorMessage = isSignUpFlow
        ? "Email not found. Please sign up again."
        : "Email not found. Please start the password reset process again.";
      toast.error(errorMessage);
      router.push(getRedirectPath());
      return;
    }

    const resendFn = isSignUpFlow ? resendSignUpOtp : resendPasswordResetOtp;
    resendFn({ recipient: tempEmail });
  };

  const handleEmailChange = (data: ChangeEmailFormValues) => {
    if (!tempEmail) {
      toast.error("Original email not found. Please sign up again.");
      router.push("/sign-up");
      return;
    }

    updateEmail(
      {
        oldEmail: tempEmail,
        newEmail: data.newEmail,
      },
      {
        onSuccess: () => {
          resetEmailForm();
          setShowChangeEmail(false);
          const resendFn = isSignUpFlow
            ? resendSignUpOtp
            : resendPasswordResetOtp;
          resendFn({ recipient: data.newEmail });
        },
      }
    );
  };

  const handleCancelEmailChange = () => {
    setShowChangeEmail(false);
    resetEmailForm();
  };

  return (
    <AnimatedForm>
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <AnimatedFormField>
            <Field>
              <FieldContent className="flex flex-col items-center">
                <Controller
                  name="otp"
                  control={control}
                  render={({ field }) => (
                    <InputOTP
                      maxLength={4}
                      value={field.value}
                      onChange={field.onChange}
                      aria-invalid={!!errors.otp}
                      containerClassName="justify-center"
                    >
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                      </InputOTPGroup>
                    </InputOTP>
                  )}
                />
                <FieldError errors={[errors.otp]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

          <motion.div
            className="text-center text-sm text-meristem-grey-400 dark:text-meristem-grey-300 space-y-2"
            variants={staggerItem}
          >
            <p>
              You haven&apos;t got the email yet?{" "}
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending || showChangeEmail}
                className="font-medium text-meristem-green hover:underline dark:text-dark-green-200 disabled:opacity-50"
              >
                {isResending ? "Resending..." : "Resend"}
              </button>
            </p>

            {isSignUpFlow && !showChangeEmail && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="pt-0.5"
              >
                <button
                  type="button"
                  onClick={() => setShowChangeEmail(true)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-meristem-green dark:text-dark-green-200 hover:text-meristem-green-100 dark:hover:text-dark-green-100 underline-offset-2 hover:underline transition-colors duration-150"
                >
                  <Mail className="size-3.5" />
                  <span>Change email address</span>
                </button>
              </motion.div>
            )}
          </motion.div>

          <AnimatePresence mode="wait">
            {showChangeEmail && isSignUpFlow && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <motion.div
                  initial={{ y: -8, opacity: 0, scale: 0.98 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: -8, opacity: 0, scale: 0.98 }}
                  transition={{
                    duration: 0.3,
                    delay: 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="mt-5 rounded-xl bg-meristem-green-50 dark:bg-dark-450 p-5 border border-meristem-green/15 dark:border-dark-green-200/20"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex items-center justify-center size-8 rounded-lg bg-meristem-green dark:bg-dark-green-200">
                        <Mail className="size-4 text-white" />
                      </div>
                      <p className="text-sm font-semibold text-meristem-grey-600 dark:text-dark-50">
                        Update email
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCancelEmailChange}
                      className="flex items-center justify-center size-7 rounded-md text-meristem-grey-400 hover:text-meristem-grey-600 hover:bg-white/60 dark:text-meristem-grey-400 dark:hover:text-dark-100 dark:hover:bg-dark-500/60 transition-all duration-150"
                      aria-label="Cancel email change"
                    >
                      <X className="size-4" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <Field>
                      <FieldLabel
                        htmlFor="newEmail"
                        className="text-meristem-grey-500 dark:text-dark-200 text-xs font-medium"
                      >
                        New Email Address
                      </FieldLabel>
                      <FieldContent>
                        <Input
                          id="newEmail"
                          type="email"
                          placeholder="Enter your new email"
                          aria-invalid={!!emailErrors.newEmail}
                          className="h-11 bg-white dark:bg-dark-550 border-meristem-grey-200/80 dark:border-dark-400/60 focus:border-meristem-green dark:focus:border-dark-green-200 focus:ring-2 focus:ring-meristem-green/15 dark:focus:ring-dark-green-200/25 transition-all duration-200 placeholder:text-meristem-grey-300"
                          {...registerEmail("newEmail")}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleEmailSubmit(handleEmailChange)();
                            }
                          }}
                        />
                        <FieldError errors={[emailErrors.newEmail]} />
                      </FieldContent>
                    </Field>

                    <div className="flex gap-2.5 pt-1">
                      <Button
                        type="button"
                        onClick={handleCancelEmailChange}
                        className="flex-1 h-11 text-sm font-medium bg-white dark:bg-dark-550 hover:bg-meristem-grey-75 dark:hover:bg-dark-500 text-meristem-grey-600 dark:text-dark-150 border border-meristem-grey-200/60 dark:border-dark-400/50 transition-all duration-150"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        disabled={isUpdatingEmail}
                        onClick={handleEmailSubmit(handleEmailChange)}
                        className="flex-1 h-11 text-sm font-semibold bg-meristem-green hover:bg-meristem-green-100 dark:bg-dark-green-200 dark:hover:bg-dark-green-100 text-white transition-all duration-150 disabled:opacity-60"
                      >
                        {isUpdatingEmail ? (
                          <span className="flex items-center justify-center gap-2">
                            <Spinner className="size-4" />
                            Updating...
                          </span>
                        ) : (
                          <span className="flex items-center justify-center gap-1.5">
                            Update & Resend
                            <ArrowRight className="size-3.5" />
                          </span>
                        )}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div variants={staggerItem}>
            <Button
              type="submit"
              className="mt-2 w-full rounded-md bg-meristem-green text-sm font-medium text-white hover:bg-meristem-green/90 disabled:bg-meristem-grey-200 dark:bg-dark-green-200 dark:text-white dark:hover:bg-dark-green-200/90 dark:disabled:bg-dark-350 disabled:opacity-100 h-12"
              disabled={isPending || !isOtpComplete}
            >
              {isPending ? (
                <>
                  <Spinner className="size-4" />
                  Verifying...
                </>
              ) : (
                "Verify"
              )}
            </Button>
          </motion.div>
        </FieldGroup>
      </form>
    </AnimatedForm>
  );
}
