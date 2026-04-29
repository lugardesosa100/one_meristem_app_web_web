"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field, FieldContent, FieldGroup, FieldLabel, FieldError } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { toast } from "sonner";

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(20, "Password must be at most 20 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[0-9]/, "Password must contain at least one number")
      .regex(/[@#$%^&+=()']/, "Password must contain at least one of @ # $ % ^ & + = ( ) &apos;"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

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

  return (
    <div className="flex gap-1.5">
      {[1, 2, 3].map((segment) => (
        <div
          key={segment}
          className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
            segment <= score ? colorMap[strength] : "bg-meristem-grey-100 dark:bg-dark-350"
          }`}
        />
      ))}
    </div>
  );
}

export function ChangePasswordPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const [isSubmitted, setIsSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onChange",
  });

  const newPassword = watch("newPassword") || "";
  const confirmPassword = watch("confirmPassword") || "";

  const onSubmit = async (data: ChangePasswordValues) => {
    setIsSubmitted(true);
    toast.success("Password updated successfully.");
    return;
  };

  const backLink = pathname?.replace(/\/change-password$/, "") ?? "#";

  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-meristem-grey-800 dark:text-dark-50">
            Change Password
          </h1>
          <p className="mt-1 text-sm font-light text-meristem-grey-425 dark:text-meristem-grey-300">
            Create a strong password to keep your account secure.
          </p>
        </div>
        <Link
          href={backLink}
          className="text-sm font-medium text-meristem-grey-500 underline-offset-4 transition hover:text-meristem-grey-800 dark:text-meristem-grey-300 dark:hover:text-dark-50"
        >
          Back to profile
        </Link>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="rounded-[32px] border border-meristem-grey-200 bg-white p-6 shadow-sm dark:border-dark-500 dark:bg-dark-800">
        <FieldGroup className="gap-6">
          <Field>
            <FieldLabel htmlFor="currentPassword">Old Password</FieldLabel>
            <FieldContent>
              <PasswordInput
                id="currentPassword"
                placeholder="Enter your old Password"
                aria-invalid={!!errors.currentPassword}
                {...register("currentPassword")}
              />
              <FieldError errors={[errors.currentPassword]} />
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel htmlFor="newPassword">New Password</FieldLabel>
            <FieldContent>
              <PasswordInput
                id="newPassword"
                placeholder="Enter your new Password"
                aria-invalid={!!errors.newPassword}
                {...register("newPassword")}
              />
              <div className="mt-3">
                <PasswordStrengthBar password={newPassword} />
              </div>
              <p className="mt-2 text-xs font-light text-meristem-grey-275 dark:text-meristem-grey-300">
                8–20 characters, one uppercase letter, one number, and one of @ # $ % ^ & + = ( ) &apos;
              </p>
              <FieldError errors={[errors.newPassword]} />
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel htmlFor="confirmPassword">Confirm Password</FieldLabel>
            <FieldContent>
              <PasswordInput
                id="confirmPassword"
                placeholder="Re-enter your Password"
                aria-invalid={!!errors.confirmPassword}
                {...register("confirmPassword")}
              />
              <FieldError errors={[errors.confirmPassword]} />
            </FieldContent>
          </Field>

          <div className="mt-1 rounded-2xl bg-meristem-grey-50 p-4 text-xs leading-6 text-meristem-grey-600 dark:bg-dark-700 dark:text-meristem-grey-300">
            {isSubmitted && isValid ? (
              <p className="text-meristem-green">Your new password is valid and ready to save.</p>
            ) : (
              <p>Passwords must match and use only allowed special characters.</p>
            )}
          </div>

          <Button type="submit" className="w-full mt-2" disabled={isSubmitting || !isValid}>
            Update Password
          </Button>
        </FieldGroup>
      </form>
    </div>
  );
}
