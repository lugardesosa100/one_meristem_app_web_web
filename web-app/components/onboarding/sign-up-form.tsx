"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { AnimatedForm, AnimatedFormField } from "./animated-form";
import { motion } from "motion/react";
import { staggerItem } from "./animation-variants";

const signUpSchema = z.object({
  fullName: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be less than 100 characters")
    .regex(/^[a-zA-Z\s]+$/, "Name should only contain letters and spaces"),
  email: z.string().email("Please enter a valid email address"),
  phoneNumber: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .regex(/^[0-9]+$/, "Phone number should only contain digits"),
  referralCode: z.string().optional(),
  termsAccepted: z.boolean().refine((val) => val === true, {
    message: "You must agree to the Terms of Use",
  }),
});

type SignUpFormValues = z.infer<typeof signUpSchema>;

export function SignUpForm() {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      termsAccepted: false,
    },
  });

  const termsAccepted = watch("termsAccepted");

  const onSubmit = async (data: SignUpFormValues) => {
    try {
      console.log("Sign up data:", data);
    } catch (error) {
      console.error("Sign up error:", error);
    }
  };

  return (
    <AnimatedForm>
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <AnimatedFormField>
            <Field>
              <FieldLabel
                htmlFor="fullName"
                className="text-meristem-grey-400 dark:text-[#9E9E9E]"
              >
                First & Last Name<span className="text-error">*</span>
              </FieldLabel>
              <FieldContent>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="e.g Imeh Usoro"
                  aria-invalid={!!errors.fullName}
                  className=""
                  {...register("fullName")}
                />
                <FieldError errors={[errors.fullName]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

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
                  className=""
                  {...register("email")}
                />
                <FieldError errors={[errors.email]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

          <AnimatedFormField>
            <Field>
              <FieldLabel
                htmlFor="phoneNumber"
                className="text-meristem-grey-400 dark:text-[#9E9E9E]"
              >
                Phone Number<span className="text-error">*</span>
              </FieldLabel>
              <FieldContent>
                <Input
                  id="phoneNumber"
                  type="tel"
                  placeholder="0816*******"
                  aria-invalid={!!errors.phoneNumber}
                  className=""
                  {...register("phoneNumber")}
                />
                <FieldError errors={[errors.phoneNumber]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

          <AnimatedFormField>
            <Field>
              <FieldLabel
                htmlFor="referralCode"
                className="text-meristem-grey-400 dark:text-[#9E9E9E]"
              >
                Referral Code{" "}
                <span className="text-meristem-grey-300 font-normal">
                  (Optional)
                </span>
              </FieldLabel>
              <FieldContent>
                <Input
                  id="referralCode"
                  type="text"
                  placeholder="e.g r73W9xd"
                  aria-invalid={!!errors.referralCode}
                  className=""
                  {...register("referralCode")}
                />
                <FieldError errors={[errors.referralCode]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

          <AnimatedFormField>
            <Field>
              <div className="flex items-start gap-3">
                <Checkbox
                  id="termsAccepted"
                  checked={termsAccepted}
                  onCheckedChange={(checked) =>
                    setValue("termsAccepted", checked === true)
                  }
                  aria-invalid={!!errors.termsAccepted}
                  className="mt-0.5 border-meristem-grey-300 dark:border-meristem-grey-600"
                />
                <Label
                  htmlFor="termsAccepted"
                  className="text-sm font-normal leading-relaxed text-meristem-grey-600 dark:text-meristem-grey-200 cursor-pointer"
                >
                  I agree to the{" "}
                  <Link
                    href="/terms"
                    className="font-medium text-[#009E5D] hover:underline dark:text-[#009E5D]"
                  >
                    Terms of Use
                  </Link>
                </Label>
              </div>
              {errors.termsAccepted && (
                <FieldError errors={[errors.termsAccepted]} />
              )}
            </Field>
          </AnimatedFormField>

          <motion.div variants={staggerItem}>
            <Button
              type="submit"
              className="mt-2 w-full rounded-md bg-meristem-green text-sm font-medium text-white hover:bg-meristem-green/90 disabled:bg-meristem-grey-200 dark:bg-[#009E5D] dark:text-white dark:hover:bg-[#009E5D]/90 dark:disabled:bg-[#3E3E3E] disabled:opacity-100 h-12"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Spinner className="size-4" />
                  Creating Account...
                </>
              ) : (
                "Create Your Account"
              )}
            </Button>
          </motion.div>
        </FieldGroup>
      </form>
    </AnimatedForm>
  );
}
