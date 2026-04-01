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
  useSendOtp,
  useVerifyOtp,
} from "@/hooks/use-auth";
import { MessageMedium, OtpType } from "@/lib/enums";
import { useAuthStore } from "@/store";
import { toast } from "sonner";

const otpSchema = z.object({
  otp: z.string().length(4, "Please enter the complete 4-digit code"),
});

type OtpFormValues = z.infer<typeof otpSchema>;

export function VerifyOtpForm({ skipAnimatedWrapper = false }: { skipAnimatedWrapper?: boolean } = {}) {
  const router = useRouter();
  const { tempEmail, tempPhone, tempBvn, passwordFlowType } = useAuthStore();

  const isSignUpFlow = passwordFlowType === "signup";
  const isJointAccountFlow = passwordFlowType === "joint-account";
  const isSecondaryJointAccountFlow = passwordFlowType === "secondary-joint-account";
  const isExistingCustomerFlow = passwordFlowType === "existing-customer";
  const isCreatePasswordFlow = isSignUpFlow || isJointAccountFlow || isSecondaryJointAccountFlow;

  const needsKey = isSecondaryJointAccountFlow || isExistingCustomerFlow;

  const otpType = isExistingCustomerFlow
    ? OtpType.EXISTING_EMAIL_VERIFICATION
    : isSecondaryJointAccountFlow
    ? OtpType.SECONDARY_EMAIL_VERIFICATION
    : isJointAccountFlow
      ? OtpType.JOINT_EMAIL_VERIFICATION
      : isSignUpFlow
        ? OtpType.EMAIL_VERIFICATION
        : OtpType.PASSWORD_RESET;

  const { mutate: verifyEmail,  isPending: isVerifying } = useVerifyOtp(otpType);
  const { mutate: resendOtp, isPending: isResending } = useSendOtp(otpType);
  const { mutate: sendPhoneOtp } = useSendOtp(OtpType.ONBOARDING_VERIFICATION, MessageMedium.SMS);

  const isPending = isVerifying;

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
    if (isExistingCustomerFlow) return "/existing-customer";
    if (isJointAccountFlow) return "/joint-account";
    if (isSecondaryJointAccountFlow) return "/sign-in";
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

    verifyEmail(
      {
        otp: data.otp,
        recipient: tempEmail,
        messageMedium: MessageMedium.EMAIL,
        ...(needsKey && tempBvn ? { key: tempBvn } : {}),
      },
      {
        onSuccess: () => {
          if ((isSignUpFlow || isJointAccountFlow) && tempPhone) {
            sendPhoneOtp(
              { recipient: tempPhone },
              {
                onSuccess: () => {
                  router.push("/verify-phone");
                },
              }
            );
          } else {
            setTimeout(() => {
              router.push("/set-password");
            }, 100);
          }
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

    resendOtp({ recipient: tempEmail });
  };

  const formContent = (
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
              Didn&apos;t get the email?{" "}
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending}
                className="font-medium text-meristem-green hover:underline dark:text-dark-green-200 disabled:opacity-50"
              >
                {isResending ? "Resending..." : "Resend code"}
              </button>
            </p>
          </motion.div>

          <motion.div variants={staggerItem}>
            <Button
              type="submit"
              className="mt-2 w-full rounded-md bg-meristem-green text-sm font-medium text-white hover:bg-meristem-green/90 disabled:bg-meristem-grey-175 dark:bg-dark-green-200 dark:text-white dark:hover:bg-dark-green-200/90 dark:disabled:bg-dark-350 disabled:opacity-100 h-12"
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

          {isCreatePasswordFlow && !isSecondaryJointAccountFlow && (
            <motion.div
              className="text-center font-light text-sm text-meristem-grey-400 dark:text-meristem-grey-300"
              variants={staggerItem}
            >
              <p>
                Wrong email address?{" "}
                <button
                  type="button"
                  onClick={() => router.push("/change-email")}
                  className="font-normal text-meristem-green hover:underline dark:text-dark-green-200"
                >
                  Change here
                </button>
              </p>
            </motion.div>
          )}
        </FieldGroup>
      </form>
  );

  if (skipAnimatedWrapper) {
    return formContent;
  }

  return <AnimatedForm>{formContent}</AnimatedForm>;
}
