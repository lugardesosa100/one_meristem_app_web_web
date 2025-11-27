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
import { useSignIn } from "@/hooks/use-auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { AnimatedForm, AnimatedFormField } from "./animated-form";
import { staggerItem } from "./animation-variants";

const signInSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters"),
});

type SignInFormValues = z.infer<typeof signInSchema>;

export function SignInForm() {
  const router = useRouter();
  const { mutate: signIn, isPending } = useSignIn();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
  });

  const onSubmit = (data: SignInFormValues) => {
    signIn(
      {
        username: data.email,
        password: data.password,
      },
      {
        onSuccess: () => {
          router.push("/dashboard");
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
                className="text-meristem-grey-400 dark:text-[#9E9E9E]"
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

          <AnimatedFormField>
            <Field>
              <FieldLabel
                htmlFor="password"
                className="text-meristem-grey-400 dark:text-[#9E9E9E]"
              >
                Password<span className="text-error">*</span>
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

          <motion.div className="flex justify-end" variants={staggerItem}>
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-meristem-green hover:underline dark:text-[#009E5D]"
            >
              Forgot Password?
            </Link>
          </motion.div>

          <motion.div variants={staggerItem}>
            <Button
              type="submit"
              className="mt-2 w-full rounded-md bg-meristem-green text-sm font-medium text-white hover:bg-meristem-green/90 disabled:bg-meristem-grey-200 dark:bg-[#009E5D] dark:text-white dark:hover:bg-[#009E5D]/90 dark:disabled:bg-[#3E3E3E] disabled:opacity-100 h-12"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Spinner className="size-4" />
                  Signing In...
                </>
              ) : (
                "Sign Into Your Account"
              )}
            </Button>
          </motion.div>
        </FieldGroup>
      </form>
    </AnimatedForm>
  );
}
