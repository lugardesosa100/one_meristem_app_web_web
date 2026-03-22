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
import { useBvnQuery, useSignUp, useSendSignUpOtp } from "@/hooks/use-auth";
import { useAuthStore } from "@/store";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { AnimatedForm, AnimatedFormField } from "./animated-form";
import { staggerItem } from "./animation-variants";

const signUpSchema = z.object({
  bvn: z
    .string()
    .length(11, "BVN must be exactly 11 digits")
    .regex(/^\d+$/, "BVN should only contain digits"),
  firstName: z
    .string()
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be less than 50 characters"),
  lastName: z
    .string()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be less than 50 characters"),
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
  const { mutate: queryBvn, isPending: isBvnLoading } = useBvnQuery();
  const { mutate: signUp, isPending: isSignUpLoading } = useSignUp();
  const { mutate: sendOtp, isPending: isSendingOtp } = useSendSignUpOtp();
  const setTempEmail = useAuthStore((state) => state.setTempEmail);
  const setPasswordFlowType = useAuthStore(
    (state) => state.setPasswordFlowType
  );

  const [showBvn, setShowBvn] = useState(false);
  const [bvnVerified, setBvnVerified] = useState(false);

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
      bvn: "",
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      referralCode: "",
    },
  });

  const bvnValue = watch("bvn");
  const termsAccepted = watch("termsAccepted");

  const handleBvnQuery = useCallback(() => {
    queryBvn(
      {
        bvn: bvnValue,
        idType: "BVN",
        country: "NG",
      },
      {
        onSuccess: (data) => {
          setValue("firstName", data.data.firstName);
          setValue("lastName", data.data.lastName);
          setValue("email", data.data.email || "");
          setValue("phoneNumber", data.data.phoneNumber || "");
          setBvnVerified(true);
        },
      }
    );
  }, [bvnValue, queryBvn, setValue]);

  useEffect(() => {
    if (bvnValue?.length === 11 && !bvnVerified && !isBvnLoading) {
      handleBvnQuery();
    }
  }, [bvnValue, bvnVerified, isBvnLoading, handleBvnQuery]);

  const handleBvnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 11);
    setValue("bvn", value);
    if (value.length !== 11) {
      setBvnVerified(false);
    }
  };

  const onSubmit = (data: SignUpFormValues) => {
    signUp(
      {
        bvn: data.bvn,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phoneNumber,
      },
      {
        onSuccess: () => {
          setTempEmail(data.email);
          setPasswordFlowType("signup");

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
        },
      }
    );
  };

  const isPending = isBvnLoading || isSignUpLoading || isSendingOtp;

  return (
    <AnimatedForm>
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <AnimatedFormField>
            <Field>
              <FieldLabel
                htmlFor="bvn"
                className="text-meristem-grey-400 dark:text-dark-200"
              >
                BVN<span className="text-error">*</span>
              </FieldLabel>
              <FieldContent>
                <div className="relative">
                  <Input
                    id="bvn"
                    type={showBvn ? "text" : "password"}
                    inputMode="numeric"
                    placeholder="Enter your BVN"
                    aria-invalid={!!errors.bvn}
                    className="pr-10"
                    value={bvnValue}
                    onChange={handleBvnChange}
                    maxLength={11}
                  />
                  <button
                    type="button"
                    onClick={() => setShowBvn(!showBvn)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-meristem-grey-400 hover:text-meristem-grey-600 dark:text-meristem-grey-300 dark:hover:text-meristem-grey-200"
                    aria-label={showBvn ? "Hide BVN" : "Show BVN"}
                  >
                    {showBvn ? (
                      <EyeOff className="size-5" />
                    ) : (
                      <Eye className="size-5" />
                    )}
                  </button>
                </div>
                <FieldError errors={[errors.bvn]} />
                {isBvnLoading && (
                  <p className="mt-1 text-xs text-meristem-grey-300 dark:text-meristem-grey-400 flex items-center gap-1">
                    <Spinner className="size-3" />
                    Verifying BVN...
                  </p>
                )}
              </FieldContent>
            </Field>
          </AnimatedFormField>

          <AnimatePresence>
            {bvnVerified && (
              <>
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                >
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
                        placeholder="First Name"
                        aria-invalid={!!errors.firstName}
                        disabled
                        className="disabled:opacity-70 disabled:cursor-not-allowed"
                        {...register("firstName")}
                      />
                      <FieldError errors={[errors.firstName]} />
                    </FieldContent>
                  </Field>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, delay: 0.05 }}
                >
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
                        placeholder="Last Name"
                        aria-invalid={!!errors.lastName}
                        disabled
                        className="disabled:opacity-70 disabled:cursor-not-allowed"
                        {...register("lastName")}
                      />
                      <FieldError errors={[errors.lastName]} />
                    </FieldContent>
                  </Field>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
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
                        {...register("email")}
                      />
                      <FieldError errors={[errors.email]} />
                    </FieldContent>
                  </Field>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, delay: 0.15 }}
                >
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
                </motion.div>
              </>
            )}
          </AnimatePresence>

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
              disabled={isPending || !bvnVerified}
            >
              {isSignUpLoading || isSendingOtp ? (
                <>
                  <Spinner className="size-4" />
                  {isSendingOtp
                    ? "Sending verification code..."
                    : "Creating Account..."}
                </>
              ) : isBvnLoading ? (
                <>
                  <Spinner className="size-4" />
                  Verifying...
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
