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
import { AnimatedFormField } from "./animated-form";
import { motion } from "motion/react";
import { staggerItem } from "./animation-variants";
import { useRouter } from "next/navigation";
import { useSendOtp, useVerifyOtp } from "@/hooks/use-auth";
import { MessageMedium, OtpType } from "@/lib/enums";
import { useAuthStore } from "@/store";
import { toast } from "sonner";

const otpSchema = z.object({
  otp: z.string().length(4, "Please enter the complete 4-digit code"),
});

type OtpFormValues = z.infer<typeof otpSchema>;

export function VerifyPhoneForm() {
  const router = useRouter();
  const tempPhone = useAuthStore((state) => state.tempPhone);
  const passwordFlowType = useAuthStore((state) => state.passwordFlowType);

  const fallbackPath = passwordFlowType === "joint-account" ? "/joint-account" : "/sign-up";

  const { mutate: verifyOtp, isPending: isVerifying } = useVerifyOtp(OtpType.ONBOARDING_VERIFICATION);
  const { mutate: resendOtp, isPending: isResending } = useSendOtp(OtpType.ONBOARDING_VERIFICATION, MessageMedium.SMS);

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
    
    if (process.env.NEXT_PUBLIC_SKIP_PHONE_OTP === "true") {
      router.push("/set-password");
      return;
    }
    
    if (!tempPhone) {
      toast.error("Phone number not found. Please try again.");
      router.push(fallbackPath);
      return;
    }

    verifyOtp(
      {
        otp: data.otp,
        recipient: tempPhone,
        messageMedium: MessageMedium.SMS,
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

  const handleSkip = () => {
    router.push("/set-password");
  };

  const handleResend = (e: React.MouseEvent) => {
    e.preventDefault();

    if (!tempPhone) {
      toast.error("Phone number not found. Please try again.");
      router.push(fallbackPath);
      return;
    }

    resendOtp({ recipient: tempPhone });
  };

  return (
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
              className="mt-2 w-full rounded-md bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 disabled:bg-meristem-grey-175 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90 dark:disabled:bg-dark-350 disabled:opacity-100 h-12"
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

          <motion.div
            className="text-center font-light text-sm text-meristem-grey-400 dark:text-meristem-grey-300"
            variants={staggerItem}
          >
            <p>
              Wrong phone number?{" "}
              <button
                type="button"
                onClick={() => router.push("/change-phone")}
                className="font-normal text-meristem-green hover:underline dark:text-dark-green-200"
              >
                Change here
              </button>
            </p>
          </motion.div>

          <motion.div className="text-center" variants={staggerItem}>
            <button
              type="button"
              onClick={handleSkip}
              className="text-sm font-medium text-meristem-grey-400 hover:underline dark:text-meristem-grey-300"
            >
              Skip for now
            </button>
          </motion.div>
        </FieldGroup>
      </form>
  );
}
