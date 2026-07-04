"use client";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { FormSelect } from "@/components/ui/form-select";
import { FormStepper } from "@/components/ui/form-stepper";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { FormPanel } from "@/components/onboarding/form-panel";
import { AnimatedFormField } from "@/components/onboarding/animated-form";
import { staggerContainer, staggerItem } from "@/components/onboarding/animation-variants";
import { useSignUp, useSendOtp, useSourceOfIncome, useOccupations, useCheckEmailOrPhoneExist } from "@/hooks/use-auth";
import { OtpType } from "@/lib/enums";
import { useAuthStore } from "@/store";
import { zodResolver } from "@hookform/resolvers/zod";
import { EyeClosed, EyeOff } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import * as z from "zod";
import { PhoneNumberInput } from "@/components/ui/phone-number-input";

const TOTAL_STEPS = 2;

const step1Schema = z.object({
  bvn: z
    .string()
    .length(11, "BVN must be exactly 11 digits")
    .regex(/^\d+$/, "BVN should only contain digits"),
  email: z.string().email("Please enter a valid email address"),
  phoneNumber: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .regex(/^[+0-9]+$/, "Phone number should only contain digits and +"),
});

const step2Schema = z.object({
  sourceOfIncome: z.string().min(1, "Source of funds is required"),
  occupation: z.string().min(1, "Occupation is required"),
  employerName: z.string().min(1, "Employer name is required"),
  referralCode: z.string().optional(),
});

type Step1FormValues = z.infer<typeof step1Schema>;
type Step2FormValues = z.infer<typeof step2Schema>;

interface Step1Data {
  bvn: string;
  email: string;
  phoneNumber: string;
}

function Step1Form({
  defaultValues,
}: {
  defaultValues?: Partial<Step1Data>;
}) {
  const router = useRouter();
  const [showBvn, setShowBvn] = useState(false);
  const tempBvn = useAuthStore((state) => state.tempBvn);
  const tempEmail = useAuthStore((state) => state.tempEmail);
  const tempPhone = useAuthStore((state) => state.tempPhone);
  const setTempBvn = useAuthStore((state) => state.setTempBvn);
  const setTempEmail = useAuthStore((state) => state.setTempEmail);
  const setTempPhone = useAuthStore((state) => state.setTempPhone);
  const { mutate: checkExist, isPending: isCheckingExist } = useCheckEmailOrPhoneExist();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    control,
    formState: { errors },
  } = useForm<Step1FormValues>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      bvn: defaultValues?.bvn || tempBvn || "",
      email: defaultValues?.email || tempEmail || "",
      phoneNumber: defaultValues?.phoneNumber || tempPhone || "",
    },
  });

  const bvnValue = watch("bvn");

  const handleBvnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 11);
    setValue("bvn", value);
  };

  const onSubmit = (data: Step1FormValues) => {
    checkExist(
      {
        email: data.email,
        phoneNumber: data.phoneNumber,
        bvn: data.bvn,
        accountType: "INDIVIDUAL",
      },
      {
        onSuccess: (response) => {
          const { emailExist, phoneNumberExist, bvnExist } = response.data;
          let hasConflict = false;

          if (emailExist) {
            setError("email", { message: "This email address is already registered." });
            hasConflict = true;
          }
          if (phoneNumberExist) {
            setError("phoneNumber", { message: "This phone number is already registered." });
            hasConflict = true;
          }
          if (bvnExist) {
            setError("bvn", { message: "This BVN is already registered." });
            hasConflict = true;
          }

          if (hasConflict) return;

          // Store data and navigate to verify-identity for SmileID
          setTempBvn(data.bvn);
          setTempEmail(data.email);
          setTempPhone(data.phoneNumber);
          router.push("/verify-identity");
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup className="gap-4">
        <AnimatedFormField>
          <Field>
            <FieldLabel htmlFor="bvn" className="text-meristem-grey-400 gap-1 dark:text-dark-200 font-light">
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
                  {showBvn ? <EyeOff className="size-5" /> : <EyeClosed />}
                </button>
              </div>
              <FieldError errors={[errors.bvn]} />
            </FieldContent>
          </Field>
        </AnimatedFormField>

        <AnimatedFormField>
          <Field>
            <FieldLabel htmlFor="email" className="text-meristem-grey-400 dark:text-dark-200 font-light">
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
        </AnimatedFormField>

        <AnimatedFormField>
          <Field>
            <FieldLabel htmlFor="phoneNumber" className="text-meristem-grey-400 dark:text-dark-200 font-light">
              Phone Number<span className="text-error">*</span>
            </FieldLabel>
            <FieldContent>
              <Controller
                name="phoneNumber"
                control={control}
                render={({ field }) => (
                  <PhoneNumberInput
                    id="phoneNumber"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    aria-invalid={!!errors.phoneNumber}
                  />
                )}
              />
              <FieldError errors={[errors.phoneNumber]} />
            </FieldContent>
          </Field>
        </AnimatedFormField>

        <motion.div variants={staggerItem}>
          <Button
            type="submit"
            disabled={isCheckingExist}
            className="mt-2 h-12 w-full rounded-md bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 disabled:bg-meristem-grey-175 disabled:opacity-100 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90 dark:disabled:bg-dark-350"
          >
            {isCheckingExist ? (
              <>
                <Spinner className="size-4" />
                Checking...
              </>
            ) : (
              "Continue"
            )}
          </Button>
        </motion.div>
      </FieldGroup>
    </form>
  );
}

function Step2Form({
  onSubmit: onFormSubmit,
  isPending,
}: {
  onSubmit: (data: Step2FormValues) => void;
  isPending: boolean;
}) {
  const { data: sourceOfIncomeData, isLoading: isSourceOfIncomeLoading } = useSourceOfIncome();
  const { data: occupationsData, isLoading: isOccupationsLoading } = useOccupations();

  const {
    handleSubmit,
    setValue,
    watch,
    register,
    formState: { errors },
  } = useForm<Step2FormValues>({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      sourceOfIncome: "",
      occupation: "",
      employerName: "",
    },
  });

  const sourceOfIncomeValue = watch("sourceOfIncome");
  const occupationValue = watch("occupation");

  const sourceOfIncomeOptions = sourceOfIncomeData?.data.sourceOfIncome ?? [];
  const occupationsOptions = occupationsData?.data.occupations ?? [];

  return (
    <form onSubmit={handleSubmit(onFormSubmit)}>
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        <FieldGroup className="gap-4">
          <AnimatedFormField>
            <Field>
              <FieldLabel htmlFor="sourceOfIncome" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                Source of Funds<span className="text-error">*</span>
              </FieldLabel>
              <FieldContent>
                <FormSelect
                  value={sourceOfIncomeValue}
                  onValueChange={(val) => setValue("sourceOfIncome", val)}
                  options={sourceOfIncomeOptions}
                  placeholder="Select Option"
                  isLoading={isSourceOfIncomeLoading}
                  aria-invalid={!!errors.sourceOfIncome}
                />
                <FieldError errors={[errors.sourceOfIncome]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

          <AnimatedFormField>
            <Field>
              <FieldLabel htmlFor="occupation" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                Occupation<span className="text-error">*</span>
              </FieldLabel>
              <FieldContent>
                <FormSelect
                  value={occupationValue}
                  onValueChange={(val) => setValue("occupation", val)}
                  options={occupationsOptions}
                  placeholder="Select your Occupation"
                  isLoading={isOccupationsLoading}
                  aria-invalid={!!errors.occupation}
                />
                <FieldError errors={[errors.occupation]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

          <AnimatedFormField>
            <Field>
              <FieldLabel htmlFor="employerName" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                Employer Name<span className="text-error">*</span>
              </FieldLabel>
              <FieldContent>
                <Input
                  id="employerName"
                  type="text"
                  placeholder="Enter Employer Name"
                  aria-invalid={!!errors.employerName}
                  {...register("employerName")}
                />
                <FieldError errors={[errors.employerName]} />
              </FieldContent>
            </Field>
          </AnimatedFormField>

          <AnimatedFormField>
            <Field>
              <FieldLabel htmlFor="referralCode" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                Referral Code
              </FieldLabel>
              <FieldContent>
                <Input
                  id="referralCode"
                  type="text"
                  placeholder="Enter Referral Code"
                  {...register("referralCode")}
                />
              </FieldContent>
            </Field>
          </AnimatedFormField>

          <motion.div variants={staggerItem}>
            <Button
              type="submit"
              className="mt-2 h-12 w-full rounded-md bg-dark-750 text-sm font-medium text-white hover:bg-dark-750/90 disabled:bg-meristem-grey-200 disabled:opacity-100 dark:bg-dark-50 dark:text-dark-900 dark:hover:bg-dark-50/90 dark:disabled:bg-dark-350"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Spinner className="size-4" />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </Button>
          </motion.div>
        </FieldGroup>
      </motion.div>
    </form>
  );
}

export function SignUpForm() {
  const router = useRouter();
  const smileIdCompleted = useAuthStore((state) => state.smileIdCompleted);
  const tempBvn = useAuthStore((state) => state.tempBvn);
  const tempEmail = useAuthStore((state) => state.tempEmail);
  const tempPhone = useAuthStore((state) => state.tempPhone);
  const setSmileIdCompleted = useAuthStore((state) => state.setSmileIdCompleted);
  const signUpSubsidiary = useAuthStore((state) => state.signUpSubsidiary);
  const signupConsent = useAuthStore((state) => state.signupConsent);
  const onboardingProcessKey = useAuthStore((state) => state.onboardingProcessKey);

  // If SmileID was just completed, skip step 1 and go directly to step 2
  const smileIdJustCompleted = smileIdCompleted && !!tempBvn && !!tempEmail && !!tempPhone;
  const [currentStep] = useState(smileIdJustCompleted ? 2 : 1);
  const [step1Data] = useState<Step1Data | null>(
    smileIdJustCompleted ? { bvn: tempBvn, email: tempEmail, phoneNumber: tempPhone } : null
  );
  const { mutate: signUp, isPending: isSignUpLoading } = useSignUp();
  const { mutate: sendOtp, isPending: isSendingOtp } = useSendOtp(OtpType.EMAIL_VERIFICATION);
  const setTempEmail = useAuthStore((state) => state.setTempEmail);
  const setTempPhone = useAuthStore((state) => state.setTempPhone);
  const setPasswordFlowType = useAuthStore((state) => state.setPasswordFlowType);

  // Clear smileIdCompleted flag after using it to skip to step 2
  useEffect(() => {
    if (smileIdJustCompleted) {
      setSmileIdCompleted(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Permissions & consent are collected upfront on /customer-preference; bounce back if missing.
  useEffect(() => {
    if (!signupConsent?.privacyAccepted || !signupConsent?.termsAccepted) {
      router.replace("/customer-preference");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signupConsent]);

  const handleStep2Submit = (data: Step2FormValues) => {
    if (!step1Data) return;

    signUp(
      {
        bvn: step1Data.bvn,
        email: step1Data.email,
        phoneNumber: step1Data.phoneNumber,
        sourceOfIncome: data.sourceOfIncome,
        occupation: data.occupation,
        employerName: data.employerName,
        referralCode: data.referralCode || undefined,
        signUpSubsidiary,
        dataSharing: signupConsent?.dataSharing ?? false,
        marketingDataSharing: signupConsent?.marketingDataSharing ?? false,
        aiAndAnalyticsDataSharing: signupConsent?.aiAndAnalyticsDataSharing ?? false,
        key: onboardingProcessKey ?? undefined,
      },
      {
        onSuccess: () => {
          const email = step1Data.email;
          const phone = step1Data.phoneNumber;
          setTempEmail(email);
          setTempPhone(phone);
          setPasswordFlowType("signup");
          sendOtp(
            { recipient: email },
            {
              onSuccess: () => {
                router.push("/verify-otp");
              },
            }
          );
        },
      }
    );
  };

  return (
    <FormPanel>
      <div className="mb-6 space-y-4">
        <h1 className="text-2xl font-medium text-meristem-grey-700 dark:text-dark-50">
          Create Your Profile
        </h1>
        <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
          Create your one Meristem Account today!
        </p>

        <FormStepper totalSteps={TOTAL_STEPS} currentStep={currentStep} />
      </div>

      {currentStep === 1 && (
        <Step1Form
          defaultValues={step1Data || undefined}
        />
      )}

      {currentStep === 2 && (
        <Step2Form
          onSubmit={handleStep2Submit}
          isPending={isSignUpLoading || isSendingOtp}
        />
      )}

      <div className="mt-4 text-center">
        <p className="text-sm font-light text-meristem-grey-425 dark:text-meristem-grey-300">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-normal text-meristem-green hover:underline dark:text-dark-green-200"
          >
            Sign in
          </Link>
        </p>
      </div>
    </FormPanel>
  );
}
