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
import { PasswordInput } from "@/components/ui/password-input";
import { Spinner } from "@/components/ui/spinner";
import { FormPanel } from "@/components/onboarding/form-panel";
import { AnimatedFormField } from "@/components/onboarding/animated-form";
import { staggerItem } from "@/components/onboarding/animation-variants";
import { useSignIn } from "@/hooks/use-auth";
import { handleApiError } from "@/lib/axios";
import { userApi } from "@/lib/api/user";
import { useAuthStore } from "@/store";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

const signInSchema = z.object({
  email: z.email("Please enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters"),
});

type SignInFormValues = z.infer<typeof signInSchema>;

export function SignInForm() {
  const router = useRouter();
  const loginType = useMemo(() => {
    if (typeof window === "undefined") return "INDIVIDUAL" as const;
    return new URLSearchParams(window.location.search).get("type") === "joint"
      ? ("JOINT" as const)
      : ("INDIVIDUAL" as const);
  }, []);
  const { mutate: signIn, isPending } = useSignIn();
  const { setUser } = useAuthStore();
  const [serverError, setServerError] = useState<{ message: string; isLocked: boolean } | null>(
    null
  );

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    mode: "onChange",
  });

  const email = watch("email");
  const password = watch("password");
  const isFormValid = signInSchema.safeParse({ email, password }).success;

  const onSubmit = (data: SignInFormValues) => {
    setServerError(null);
    signIn(
      { username: data.email, password: data.password, loginType },
      {
        onSuccess: async () => {
          try {
            const profile = await userApi.getProfile();
            const profileData = profile.data;
            const userData = profileData.usersDetails;
            setUser({
              id: userData.id,
              email: userData.email,
              firstName: userData.firstName,
              lastName: userData.lastName,
              phoneNumber: userData.phoneNumber,
              status: userData.status,
              middlewareCustomerId: userData.middlewareCustomerId,
              referralCode: userData.referralCode,
              pinSet: userData.pinSet,
              emailVerified: userData.emailVerified,
              onboardingCompleted: userData.onboardingCompleted,
              allDataShared: userData.allDataShared,
              userInstruments: profileData.userInstrumentResponses,
              userOptions: profileData.userOptionResponses,
            });

            if (!userData.middlewareCustomerId) {
              router.push("/account-pending");
            } else if (!userData.pinSet) {
              router.push("/create-pin");
            } else {
              router.push("/landing");
            }
          } catch {
            router.push("/landing");
          }
        },
        onError: (error) => {
          const apiError = handleApiError(error);
          const text = `${apiError.error_description ?? ""} ${apiError.message ?? ""}`.toLowerCase();
          const isLocked = text.includes("lock");
          setServerError({
            message: apiError.message || "Sign in failed. Please try again.",
            isLocked,
          });
        },
      }
    );
  };

  return (
    <FormPanel>
      <div className="mb-6 space-y-2">
        <h1 className="text-2xl font-medium text-meristem-grey-650 dark:text-dark-50">
          {loginType === "JOINT" ? "Sign in to Joint Account" : "Sign in to continue"}
        </h1>
        <p className="text-sm font-light text-meristem-grey-425 dark:text-meristem-grey-300">
          Enter your details to continue where you left off
        </p>
      </div>

      {/* Server-side error / locked account banner */}
      {serverError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 dark:border-red-900/40 dark:bg-red-950/30">
          {serverError.isLocked ? (
            <>
              <p className="text-sm font-medium text-red-700 dark:text-red-400">Account Locked</p>
              <p className="mt-1 text-xs text-red-600 dark:text-red-500">
                Your account has been locked due to multiple failed login attempts. Please{" "}
                <Link
                  href="/forgot-password"
                  className="font-medium underline underline-offset-2 hover:text-red-700 dark:hover:text-red-300"
                >
                  reset your password
                </Link>{" "}
                to regain access.
              </p>
            </>
          ) : (
            <p className="text-sm text-red-700 dark:text-red-400">{serverError.message}</p>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup className="gap-4">
          <AnimatedFormField>
            <Field>
              <FieldLabel
                htmlFor="email"
                className="text-meristem-grey-400 dark:text-dark-200 font-light"
              >
                Email Address
              </FieldLabel>
              <FieldContent>
                <Input
                  id="email"
                  type="email"
                  placeholder="e.g imehusoro@yopmail.com"
                  aria-invalid={!!errors.email}
                  {...register("email")}
                />
                <FieldError className="text-xs" errors={[errors.email]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

          <AnimatedFormField>
            <Field>
              <FieldLabel
                htmlFor="password"
                className="text-meristem-grey-400 dark:text-dark-200 font-light"
              >
                Password
              </FieldLabel>
              <FieldContent>
                <PasswordInput
                  id="password"
                  placeholder="Enter your Password"
                  aria-invalid={!!errors.password}
                  {...register("password")}
                />
                <FieldError className="text-xs" errors={[errors.password]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

          <motion.div className="flex justify-end" variants={staggerItem}>
            <Link
              href="/forgot-password"
              className="text-sm font-light text-meristem-grey-400 hover:underline dark:text-meristem-grey-300"
            >
              Forgot password?
            </Link>
          </motion.div>

          <motion.div variants={staggerItem}>
            <Button
              type="submit"
              className="mt-2 h-12 w-full rounded-md bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 disabled:bg-meristem-grey-200 disabled:opacity-100 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90 dark:disabled:bg-dark-350"
              disabled={isPending || !isFormValid}
            >
              {isPending ? (
                <>
                  <Spinner className="size-4" />
                  Signing In...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </motion.div>
        </FieldGroup>
      </form>
    </FormPanel>
  );
}
