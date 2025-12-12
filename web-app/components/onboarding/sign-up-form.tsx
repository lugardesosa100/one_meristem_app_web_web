"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useSignUp } from "@/hooks/use-auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { AnimatedForm, AnimatedFormField } from "./animated-form";
import { staggerItem } from "./animation-variants";

const signUpSchema = z.object({
  firstName: z
    .string()
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be less than 50 characters")
    .regex(/^[a-zA-Z]+$/, "First name should only contain letters"),
  lastName: z
    .string()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be less than 50 characters")
    .regex(/^[a-zA-Z]+$/, "Last name should only contain letters"),
  email: z.string().email("Please enter a valid email address"),
  phoneNumber: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .regex(/^[+0-9]+$/, "Phone number should only contain digits and +"),
  referralCode: z.string().optional(),
  termsAccepted: z.boolean().refine((val) => val === true, {
    message: "You must agree to the Terms of Use",
  }),
});

type SignUpFormValues = z.infer<typeof signUpSchema>;

export function SignUpForm() {
  const router = useRouter();
  const { mutate: signUp, isPending } = useSignUp();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      termsAccepted: false,
    },
  });

  const termsAccepted = watch("termsAccepted");

  const onSubmit = (data: SignUpFormValues) => {
    signUp(
      {
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phoneNumber,
      },
      {
        onSuccess: () => {
          router.push("/set-password");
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
                htmlFor="firstName"
                className="text-meristem-grey-400 dark:text-dark-200"
              >
                First Name<span className="text-error">*</span>
              </FieldLabel>
              <FieldContent>
                <Input
                  id="firstName"
                  type="text"
                  placeholder="e.g Imeh"
                  aria-invalid={!!errors.firstName}
                  {...register("firstName")}
                />
                <FieldError errors={[errors.firstName]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

          <AnimatedFormField>
            <Field>
              <FieldLabel
                htmlFor="lastName"
                className="text-meristem-grey-400 dark:text-dark-200"
              >
                Last Name<span className="text-error">*</span>
              </FieldLabel>
              <FieldContent>
                <Input
                  id="lastName"
                  type="text"
                  placeholder="e.g Usoro"
                  aria-invalid={!!errors.lastName}
                  {...register("lastName")}
                />
                <FieldError errors={[errors.lastName]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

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
                  placeholder="e.g johndoe@yopmail.com"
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
                className="text-meristem-grey-400 dark:text-dark-200"
              >
                Phone Number<span className="text-error">*</span>
              </FieldLabel>
              <FieldContent>
                <Input
                  id="phoneNumber"
                  type="tel"
                  placeholder="eg. 09098989876"
                  aria-invalid={!!errors.phoneNumber}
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
                className="text-meristem-grey-400 dark:text-dark-200"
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
                    className="font-medium text-dark-green-200 hover:underline dark:text-dark-green-200"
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
              className="mt-2 w-full rounded-md bg-meristem-green text-sm font-medium text-white hover:bg-meristem-green/90 disabled:bg-meristem-grey-200 dark:bg-dark-green-200 dark:text-white dark:hover:bg-dark-green-200/90 dark:disabled:bg-dark-350 disabled:opacity-100 h-12"
              disabled={isPending}
            >
              {isPending ? (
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
