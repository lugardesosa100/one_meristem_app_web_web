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
import { OnboardingFooter } from "@/components/onboarding/onboarding-footer";
import { useOnboardingContext } from "@/components/onboarding/onboarding-layout-client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import * as z from "zod";
import { AnimatedFormField } from "./animated-form";
import { motion } from "motion/react";
import { staggerContainer, staggerItem } from "./animation-variants";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSendOtp, useVerifyOtp } from "@/hooks/use-auth";
import { MessageMedium, OtpType } from "@/lib/enums";
import { useAuthStore } from "@/store";
import { toast } from "sonner";
import { useState, useLayoutEffect } from "react";

const otpSchema = z.object({
  otp: z.string().length(4, "Please enter the complete 4-digit code"),
});

type OtpFormValues = z.infer<typeof otpSchema>;

export function ExistingCustomerOtpForm() {
  const router = useRouter();
  const { tempEmail, tempPhone, tempBvn, onboardingProcessKey, setTempEmail } = useAuthStore();
  const { setHideFooter } = useOnboardingContext();

  useLayoutEffect(() => {
    setHideFooter(true);
    return () => setHideFooter(false);
  }, [setHideFooter]);

  const [usePhoneOtp, setUsePhoneOtp] = useState(false);

  const otpType = OtpType.EXISTING_EMAIL_VERIFICATION;

  const { mutate: verifyOtp, isPending: isVerifying } = useVerifyOtp(otpType);
  const { mutate: resendPhoneOtp, isPending: isResendingPhone } = useSendOtp(otpType, 2);
  const { mutate: resendEmailOtp, isPending: isResendingEmail } = useSendOtp(otpType, 1);
  const { mutate: sendPhoneVerificationOtp } = useSendOtp(OtpType.EXISTING_EMAIL_VERIFICATION, MessageMedium.SMS);

  const isPending = isVerifying;
  const isResending = isResendingPhone || isResendingEmail;

  const currentRecipient = usePhoneOtp ? tempPhone : tempEmail;

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otp: "",
    },
  });

  const otp = watch("otp") || "";
  const isOtpComplete = otp.length === 4;

  const onSubmit = (data: OtpFormValues) => {
    if (!currentRecipient) {
      toast.error("Recipient not found. Please try again.");
      router.push("/existing-customer");
      return;
    }

    verifyOtp(
      {
        otp: data.otp,
        recipient: currentRecipient,
        messageMedium: usePhoneOtp ? MessageMedium.SMS : MessageMedium.EMAIL,
        key: onboardingProcessKey ?? tempBvn ?? undefined,
      },
      {
        onSuccess: (response) => {

          if (response.data.message) {
            setTempEmail(response.data.message);
          }

          const phone = tempPhone;
          if (phone) {
            sendPhoneVerificationOtp(
              { recipient: phone },
              {
                onSuccess: () => {
                  router.push("/verify-phone");
                },
                onError: () => {
                  // Still navigate even if OTP send fails — user can resend on the phone screen
                  router.push("/verify-phone");
                },
              }
            );
          } else {
            setTimeout(() => {
              router.push("/verify-phone");
            }, 100);
          }
        },
      }
    );
  };

  const handleResend = (e: React.MouseEvent) => {
    e.preventDefault();

    if (!currentRecipient) {
      toast.error("Recipient not found. Please try again.");
      router.push("/existing-customer");
      return;
    }

    if (usePhoneOtp) {
      resendPhoneOtp({ recipient: currentRecipient });
    } else {
      resendEmailOtp({ recipient: currentRecipient });
    }
  };

  const handleToggleOtpMethod = () => {
    const switchingToEmail = usePhoneOtp;
    setUsePhoneOtp(!usePhoneOtp);
    reset({ otp: "" });

    // Send OTP to the new recipient
    const newRecipient = switchingToEmail ? tempEmail : tempPhone;
    if (newRecipient) {
      if (switchingToEmail) {
        resendEmailOtp({ recipient: newRecipient });
      } else {
        resendPhoneOtp({ recipient: newRecipient });
      }
    }
  };

  return (
    <div className="flex flex-1 flex-col items-center px-4 py-4 lg:px-12 lg:py-8">
      <div className="flex w-full items-center justify-start mb-6">
        <Link
          href="/customer-preference"
          className="flex items-center bg-neutral-800/30 rounded-md py-3 px-4 gap-2 text-sm font-medium text-white/80 transition-colors hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Back to website
        </Link>
      </div>

      <motion.div
        className="w-full max-w-lg rounded-lg border-meristem-grey-200 bg-white p-6 shadow-lg dark:bg-dark-700 lg:p-10"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          <div className="mb-6 flex justify-end">
            <Image
              src="/svgs/one-meristem-logo.svg"
              alt="Meristem Logo"
              width={150}
              height={40}
              className="hidden dark:block"
              priority
            />
            <Image
              src="/images/meristem-logo-dark.svg"
              alt="Meristem Logo"
              width={150}
              height={40}
              className="dark:hidden"
              priority
            />
          </div>

          <div className="mb-6 space-y-2">
            <h1 className="text-2xl font-medium text-meristem-grey-650 dark:text-dark-50">
              OTP Verification
            </h1>
            <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
              {usePhoneOtp ? (
                "Enter the verification code we just sent to your registered phone number"
              ) : (
                <>
                  Enter the verification code we just sent to{" "}
                  <span className="font-medium text-meristem-green dark:text-dark-green-200">
                    {tempEmail}
                  </span>
                </>
              )}
            </p>
          </div>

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
                  className="mt-2 w-full rounded-md bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 disabled:bg-meristem-grey-200 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90 dark:disabled:bg-dark-350 disabled:opacity-100 h-12"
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

              <motion.div
                className="text-center text-sm text-meristem-grey-400 dark:text-meristem-grey-300"
                variants={staggerItem}
              >
                <button
                  type="button"
                  onClick={handleToggleOtpMethod}
                  disabled={isResending}
                  className="font-medium text-meristem-green hover:underline dark:text-dark-green-200 disabled:opacity-50"
                >
                  {usePhoneOtp ? "Try email address" : "Use phone number instead"}
                </button>
              </motion.div>
            </FieldGroup>
          </form>
        </motion.div>
      </motion.div>

      <div className="mt-auto w-full max-w-4xl pt-6">
        <OnboardingFooter variant="overlay" />
      </div>
    </div>
  );
}
