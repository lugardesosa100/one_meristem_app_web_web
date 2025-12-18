"use client";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
} from "@/components/ui/field";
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
import { motion } from "motion/react";
import { staggerItem } from "./animation-variants";
import { useRouter } from "next/navigation";
import {
  useVerifySignUpOtp,
  useSendSignUpOtp,
  useVerifyPasswordResetOtp,
  useSendPasswordResetOtp,
} from "@/hooks/use-auth";
import { useAuthStore } from "@/store";
import { toast } from "sonner";

const otpSchema = z.object({
  otp: z.string().length(4, "Please enter the complete 4-digit code"),
});

type OtpFormValues = z.infer<typeof otpSchema>;

export function VerifyOtpForm() {
  const router = useRouter();
  const { tempEmail, passwordFlowType } = useAuthStore();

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
            className="text-center text-sm text-meristem-grey-400 dark:text-meristem-grey-300"
            variants={staggerItem}
          >
            You haven&apos;t got the email yet?{" "}
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending}
              className="font-medium text-meristem-green hover:underline dark:text-dark-green-200 disabled:opacity-50"
            >
              {isResending ? "Resending..." : "Resend"}
            </button>
          </motion.div>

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
