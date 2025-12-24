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
import { useSendPasswordResetOtp } from "@/hooks/use-auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { AnimatedForm, AnimatedFormField } from "./animated-form";
import { staggerItem } from "./animation-variants";

const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordForm() {
  const router = useRouter();
  const { mutate: sendOtp, isPending } = useSendPasswordResetOtp();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = (data: ForgotPasswordFormValues) => {
    sendOtp(
      { recipient: data.email },
      {
        onSuccess: () => {
          setTimeout(() => {
            router.push("/verify-otp");
          }, 100);
        },
      }
    );
  };

  
  return (
    <AnimatedForm>
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <AnimatedFormField>
            <Field>
              <FieldLabel
                htmlFor="email"
                className="text-meristem-grey-400 dark:text-dark-200"
              >
                Email Address<span className="text-error">*</span>
              </FieldLabel>
              <FieldContent>
                <Input
                  id="email"
                  type="email"
                  placeholder="e.g imehusoro@yopmail.com"
                  aria-invalid={!!errors.email}
                  {...register("email")}
                />
                <FieldError errors={[errors.email]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

          <motion.div variants={staggerItem}>
            <Button
              type="submit"
              className="mt-2 w-full rounded-md bg-meristem-green text-sm font-medium text-white hover:bg-meristem-green/90 disabled:bg-meristem-grey-200 dark:bg-dark-green-200 dark:text-white dark:hover:bg-dark-green-200/90 dark:disabled:bg-dark-350 disabled:opacity-100 h-12"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Spinner className="size-4" />
                  Sending Reset Code...
                </>
              ) : (
                "Send Reset Code"
              )}
            </Button>
          </motion.div>
        </FieldGroup>
      </form>
    </AnimatedForm>
  );
}
