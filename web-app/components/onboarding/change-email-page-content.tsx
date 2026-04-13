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
import { Spinner } from "@/components/ui/spinner";
import { useUpdateEmail, useSendOtp } from "@/hooks/use-auth";
import { OtpType } from "@/lib/enums";
import { useAuthStore } from "@/store";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { AnimatedFormField } from "./animated-form";
import { staggerItem } from "./animation-variants";
import { FormPanel } from "./form-panel";
import { toast } from "sonner";

const changeEmailSchema = z.object({
  newEmail: z.string().email("Please enter a valid email address"),
});

type ChangeEmailFormValues = z.infer<typeof changeEmailSchema>;

export function ChangeEmailPageContent() {
  const router = useRouter();
  const { tempEmail, passwordFlowType } = useAuthStore();
  const { mutate: updateEmail, isPending: isUpdatingEmail } = useUpdateEmail();

  const isSignUpFlow = passwordFlowType === "signup";
  const isJointAccountFlow = passwordFlowType === "joint-account";

  const otpType = isJointAccountFlow
    ? OtpType.JOINT_EMAIL_VERIFICATION
    : isSignUpFlow
      ? OtpType.EMAIL_VERIFICATION
      : OtpType.PASSWORD_RESET;
  const { mutate: resendOtp } = useSendOtp(otpType);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ChangeEmailFormValues>({
    resolver: zodResolver(changeEmailSchema),
  });

  const onSubmit = (data: ChangeEmailFormValues) => {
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
          resendOtp({ recipient: data.newEmail });
          router.push("/verify-otp");
        },
      }
    );
  };

  return (
    <FormPanel>
      <div className="mb-6 space-y-2">
        <h1 className="text-2xl font-semibold text-meristem-grey-700 dark:text-dark-50">
          Change Email Address
        </h1>
        <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
          Please make sure you enter a valid email address this time around
        </p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <AnimatedFormField>
            <Field>
              <FieldLabel
                htmlFor="newEmail"
                className="text-meristem-grey-400 dark:text-dark-200"
              >
                Email Address
              </FieldLabel>
              <FieldContent>
                <Input
                  id="newEmail"
                  type="email"
                  placeholder="Enter your email address"
                  aria-invalid={!!errors.newEmail}
                  {...register("newEmail")}
                />
                <FieldError errors={[errors.newEmail]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

          <motion.div variants={staggerItem}>
            <Button
              type="submit"
              className="mt-2 w-full rounded-md bg-meristem-green text-sm font-medium text-white hover:bg-meristem-green/90 disabled:bg-meristem-grey-200 dark:bg-dark-green-200 dark:text-white dark:hover:bg-dark-green-200/90 dark:disabled:bg-dark-350 disabled:opacity-100 h-12"
              disabled={isUpdatingEmail}
            >
              {isUpdatingEmail ? (
                <>
                  <Spinner className="size-4" />
                  Updating...
                </>
              ) : (
                "Continue"
              )}
            </Button>
          </motion.div>
        </FieldGroup>
      </form>
    </FormPanel>
  );
}
