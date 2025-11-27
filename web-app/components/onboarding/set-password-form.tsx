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
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useMemo } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { AnimatedForm, AnimatedFormField } from "./animated-form";
import { motion, AnimatePresence } from "motion/react";
import {
  staggerItem,
  expandHeight,
  slideInLeftStagger,
  checkmarkSpring,
  circleExit,
} from "./animation-variants";
import { useRouter } from "next/navigation";
import { useSetPassword, useResetPassword } from "@/hooks/use-auth";
import { useAuthStore } from "@/lib/auth-store";
import { toast } from "sonner";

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
        /[!@#$%^&*(),.?":{}|<>]/,
        "Password must contain at least one special character"
      ),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type SetPasswordFormValues = z.infer<typeof setPasswordSchema>;

interface PasswordRequirement {
  label: string;
  met: boolean;
}

export function SetPasswordForm() {
  const router = useRouter();
  const { tempEmail, passwordFlowType } = useAuthStore();
  const { mutate: setPassword, isPending: isSettingPassword } =
    useSetPassword();
  const { mutate: resetPassword, isPending: isResettingPassword } =
    useResetPassword();

  const isPending = isSettingPassword || isResettingPassword;
  const isForgotPasswordFlow = passwordFlowType === "forgot-password";

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SetPasswordFormValues>({
    resolver: zodResolver(setPasswordSchema),
  });

  const password = watch("password") || "";

  const requirements: PasswordRequirement[] = useMemo(
    () => [
      {
        label: "Be between 8-20 characters",
        met: password.length >= 8 && password.length <= 20,
      },
      {
        label: "Contain one upper case letter",
        met: /[A-Z]/.test(password),
      },
      {
        label: "Include one or more numbers",
        met: /[0-9]/.test(password),
      },
      {
        label: "Have one or more special characters (e.g., @, #, $, !)",
        met: /[!@#$%^&*(),.?":{}|<>]/.test(password),
      },
    ],
    [password]
  );

  const allRequirementsMet = requirements.every((req) => req.met);

  const onSubmit = (data: SetPasswordFormValues) => {
    if (!tempEmail) {
      const errorMessage = isForgotPasswordFlow
        ? "Email not found. Please start the password reset process again."
        : "Email not found. Please sign up again.";
      const redirectPath = isForgotPasswordFlow
        ? "/forgot-password"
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
            // Navigate first - don't clear state here to avoid race condition
            // State will be cleared when user signs in
            router.push("/sign-in");
          },
        }
      );
    } else {
      setPassword(
        {
          email: tempEmail,
          password: data.password,
          confirmPassword: data.confirmPassword,
        },
        {
          onSuccess: () => {
            // Navigate first - don't clear state here to avoid race condition
            // State will be cleared when user signs in
            router.push("/sign-in");
          },
        }
      );
    }
  };

  return (
    <AnimatedForm>
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <AnimatedFormField>
            <Field>
              <FieldLabel
                htmlFor="password"
                className="text-meristem-grey-400 dark:text-[#9E9E9E]"
              >
                Create Password<span className="text-error">*</span>
              </FieldLabel>
              <FieldContent>
                <PasswordInput
                  id="password"
                  placeholder="Enter Password"
                  aria-invalid={!!errors.password}
                  {...register("password")}
                />
                <FieldError errors={[errors.password]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

          <AnimatedFormField>
            <Field>
              <FieldLabel
                htmlFor="confirmPassword"
                className="text-meristem-grey-400 dark:text-[#9E9E9E]"
              >
                Confirm Password<span className="text-error">*</span>
              </FieldLabel>
              <FieldContent>
                <PasswordInput
                  id="confirmPassword"
                  placeholder="Re-enter Password"
                  aria-invalid={!!errors.confirmPassword}
                  {...register("confirmPassword")}
                />
                <FieldError errors={[errors.confirmPassword]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

          {password && (
            <motion.div className="space-y-2" {...expandHeight}>
              <motion.p
                className={`text-sm font-medium transition-colors duration-300 ${
                  allRequirementsMet
                    ? "text-[#00643C] dark:text-[#00643C]"
                    : "text-[#FF0000] dark:text-[#F83B3B]"
                }`}
              >
                To make your account secure, it should
              </motion.p>
              <ul className="space-y-2">
                {requirements.map((requirement, index) => (
                  <motion.li
                    key={index}
                    className="flex items-start gap-2"
                    {...slideInLeftStagger(index * 0.05)}
                  >
                    <AnimatePresence mode="wait">
                      {requirement.met ? (
                        <motion.div key="checked" {...checkmarkSpring}>
                          <CheckCircle2 className="size-4 mt-0.5 shrink-0 fill-[#00643C] dark:fill-[#00643C] text-white dark:text-white stroke-white dark:stroke-white stroke-2" />
                        </motion.div>
                      ) : (
                        <motion.div key="unchecked" {...circleExit}>
                          <Circle className="size-4 mt-0.5 text-[#FF0000] dark:text-[#F83B3B] shrink-0" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <motion.span
                      className={`text-sm transition-colors duration-300 ${
                        requirement.met
                          ? "text-[#00643C] dark:text-[#00643C]"
                          : "text-[#FF0000] dark:text-[#F83B3B]"
                      }`}
                    >
                      {requirement.label}
                    </motion.span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          )}

          <motion.div variants={staggerItem}>
            <Button
              type="submit"
              className="mt-2 w-full rounded-md bg-meristem-green text-sm font-medium text-white hover:bg-meristem-green/90 disabled:bg-meristem-grey-200 dark:bg-[#009E5D] dark:text-white dark:hover:bg-[#009E5D]/90 dark:disabled:bg-[#3E3E3E] disabled:opacity-100 h-12"
              disabled={isPending || !allRequirementsMet}
            >
              {isPending ? (
                <>
                  <Spinner className="size-4" />
                  {isForgotPasswordFlow
                    ? "Resetting Password..."
                    : "Setting Password..."}
                </>
              ) : isForgotPasswordFlow ? (
                "Reset Password"
              ) : (
                "Create Your Password"
              )}
            </Button>
          </motion.div>
        </FieldGroup>
      </form>
    </AnimatedForm>
  );
}
