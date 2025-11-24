"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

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
    <div className="w-full rounded-lg border border-meristem-grey-200 bg-[#FAFAFA] p-6 shadow-lg dark:border-meristem-grey-700 dark:bg-[#181818] lg:p-8">
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="fullName" className="text-foreground">
              First & Last Name<span className="text-error">*</span>
            </FieldLabel>
            <FieldContent>
              <Input
                id="fullName"
                type="text"
                placeholder="e.g Imeh Usoro"
                aria-invalid={!!errors.fullName}
                className="bg-meristem-grey-75 text-foreground placeholder:text-muted-foreground dark:bg-meristem-grey-700 dark:text-foreground dark:border-meristem-grey-600"
                {...register("fullName")}
              />
              <FieldError errors={[errors.fullName]} />
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel htmlFor="email" className="text-foreground">
              Email Address<span className="text-error">*</span>
            </FieldLabel>
            <FieldContent>
              <Input
                id="email"
                type="email"
                placeholder="e.g imehusoro@yopmail.com"
                aria-invalid={!!errors.email}
                className="bg-meristem-grey-75 text-foreground placeholder:text-muted-foreground dark:bg-meristem-grey-700 dark:text-foreground dark:border-meristem-grey-600"
                {...register("email")}
              />
              <FieldError errors={[errors.email]} />
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel htmlFor="phoneNumber" className="text-foreground">
              Phone Number<span className="text-error">*</span>
            </FieldLabel>
            <FieldContent>
              <Input
                id="phoneNumber"
                type="tel"
                placeholder="08169*******"
                aria-invalid={!!errors.phoneNumber}
                className="bg-meristem-grey-75 text-foreground placeholder:text-muted-foreground dark:bg-meristem-grey-700 dark:text-foreground dark:border-meristem-grey-600"
                {...register("phoneNumber")}
              />
              <FieldError errors={[errors.phoneNumber]} />
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel htmlFor="referralCode" className="text-foreground">
              Referral Code{" "}
              <span className="text-muted-foreground font-normal">
                (Optional)
              </span>
            </FieldLabel>
            <FieldContent>
              <Input
                id="referralCode"
                type="text"
                placeholder="e.g r73W9xd"
                aria-invalid={!!errors.referralCode}
                className="bg-meristem-grey-75 text-foreground placeholder:text-muted-foreground dark:bg-meristem-grey-700 dark:text-foreground dark:border-meristem-grey-600"
                {...register("referralCode")}
              />
              <FieldError errors={[errors.referralCode]} />
            </FieldContent>
          </Field>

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
                className="text-sm font-normal leading-relaxed text-foreground cursor-pointer"
              >
                I agree to the{" "}
                <Link
                  href="/terms"
                  className="font-medium text-meristem-green hover:underline dark:text-meristem-green-300"
                >
                  Terms of Use
                </Link>
              </Label>
            </div>
            {errors.termsAccepted && (
              <FieldError errors={[errors.termsAccepted]} />
            )}
          </Field>

          <Button
            type="submit"
            className="mt-2 w-full rounded-md bg-meristem-grey-500 text-base font-medium text-white hover:bg-meristem-grey-600 disabled:opacity-50 dark:bg-meristem-grey-700 dark:text-white dark:hover:bg-meristem-grey-600"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Creating Account..." : "Create Your Account"}
          </Button>
        </FieldGroup>
      </form>
    </div>
  );
}
