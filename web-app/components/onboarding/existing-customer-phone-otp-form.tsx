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
import { useLayoutEffect } from "react";

const otpSchema = z.object({
  otp: z.string().length(4, "Please enter the complete 4-digit code"),
});

type OtpFormValues = z.infer<typeof otpSchema>;

export function ExistingCustomerPhoneOtpForm() {
  const router = useRouter();
  const { tempPhone, tempBvn, onboardingProcessKey } = useAuthStore();
  const { setHideFooter } = useOnboardingContext();

  useLayoutEffect(() => {
    setHideFooter(true);
    return () => setHideFooter(false);
  }, [setHideFooter]);

  const { mutate: verifyOtp, isPending: isVerifying } = useVerifyOtp(OtpType.EXISTING_EMAIL_VERIFICATION);
  const { mutate: resendOtp, isPending: isResending } = useSendOtp(OtpType.EXISTING_EMAIL_VERIFICATION, MessageMedium.SMS);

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

  const onSubmit = (data: OtpFormValues) => {
    // Temporary bypass: skip phone OTP verification until backend SMS is ready
    if (process.env.NEXT_PUBLIC_SKIP_PHONE_OTP === "true") {
      router.push("/set-password");
      return;
    }

    if (!tempPhone) {
      toast.error("Phone number not found. Please try again.");
      router.push("/existing-customer");
      return;
    }

    verifyOtp(
      {
        otp: data.otp,
        recipient: tempPhone,
        messageMedium: MessageMedium.SMS,
        key: onboardingProcessKey ?? tempBvn ?? undefined,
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

    if (!tempPhone) {
      toast.error("Phone number not found. Please try again.");
      router.push("/existing-customer");
      return;
    }

    resendOtp({ recipient: tempPhone });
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
              Phone Number Verification
            </h1>
            <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
              Enter the verification code we just sent to your registered phone
              number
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
                  Didn&apos;t get a code?{" "}
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={isResending}
                    className="font-medium text-meristem-green hover:underline dark:text-dark-green-200 disabled:opacity-50"
                  >
                    {isResending ? "Resending..." : "Resend"}
                  </button>
                </p>
              </motion.div>

              <motion.div variants={staggerItem}>
                <Button
                  type="submit"
                  className="mt-2 w-full rounded-md bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 disabled:bg-meristem-grey-200 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90 dark:disabled:bg-dark-350 disabled:opacity-100 h-12"
                  disabled={isVerifying || !isOtpComplete}
                >
                  {isVerifying ? (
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
        </motion.div>
      </motion.div>

      <div className="mt-auto w-full max-w-4xl pt-6">
        <OnboardingFooter variant="overlay" />
      </div>
    </div>
  );
}
