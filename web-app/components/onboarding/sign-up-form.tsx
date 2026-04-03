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
import { FormSelect } from "@/components/ui/form-select";
import { FormStepper } from "@/components/ui/form-stepper";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { FormPanel } from "@/components/onboarding/form-panel";
import { AnimatedFormField } from "@/components/onboarding/animated-form";
import { staggerContainer, staggerItem } from "@/components/onboarding/animation-variants";
import { useSignUp, useSendOtp, useSourceOfIncome, useOccupations } from "@/hooks/use-auth";
import { OtpType } from "@/lib/enums";
import { useAuthStore } from "@/store";
import { zodResolver } from "@hookform/resolvers/zod";
import { EyeClosed, EyeOff } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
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
  firstName: z
    .string()
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be less than 50 characters"),
  middleName: z.string().optional(),
  lastName: z
    .string()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be less than 50 characters"),
  email: z.string().email("Please enter a valid email address"),
  phoneNumber: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .regex(/^[+0-9]+$/, "Phone number should only contain digits and +"),
  termsAccepted: z.boolean().refine((val) => val === true, {
    message: "You must agree to the Terms of Use and Privacy Policy",
  }),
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
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phoneNumber: string;
}

function Step1Form({
  onComplete,
  defaultValues,
}: {
  onComplete: (data: Step1Data) => void;
  defaultValues?: Partial<Step1Data>;
}) {
  const router = useRouter();
  const [showBvn, setShowBvn] = useState(false);
  const smileIdData = useAuthStore((state) => state.smileIdData);
  const tempBvn = useAuthStore((state) => state.tempBvn);
  const setTempBvn = useAuthStore((state) => state.setTempBvn);
  const setSmileIdData = useAuthStore((state) => state.setSmileIdData);
  const [bvnVerified, setBvnVerified] = useState(!!defaultValues?.firstName || !!smileIdData);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { errors },
  } = useForm<Step1FormValues>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      bvn: defaultValues?.bvn || tempBvn || "",
      firstName: defaultValues?.firstName || smileIdData?.firstName || "",
      middleName: defaultValues?.middleName || smileIdData?.middleName || "",
      lastName: defaultValues?.lastName || smileIdData?.lastName || "",
      email: defaultValues?.email || smileIdData?.email || "",
      phoneNumber: defaultValues?.phoneNumber || smileIdData?.phoneNumber || "",
      termsAccepted: false,
    },
  });

  const bvnValue = watch("bvn");
  const termsAccepted = watch("termsAccepted");

  // Clear smileIdData from store after consuming it
  useEffect(() => {
    if (smileIdData) {
      setSmileIdData(null);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleBvnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 11);
    setValue("bvn", value);
    if (value.length !== 11) {
      setBvnVerified(false);
    }
  };

  const handleVerifyBvn = () => {
    if (bvnValue?.length === 11 && termsAccepted) {
      setTempBvn(bvnValue);
      router.push("/verify-identity");
    }
  };

  const onSubmit = (data: Step1FormValues) => {
    onComplete({
      bvn: data.bvn,
      firstName: data.firstName,
      middleName: data.middleName,
      lastName: data.lastName,
      email: data.email,
      phoneNumber: data.phoneNumber,
    });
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
                  <FieldLabel htmlFor="firstName" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                    First Name
                  </FieldLabel>
                  <FieldContent>
                    <Input
                      id="firstName"
                      type="text"
                      placeholder="First Name"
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
                  <FieldLabel htmlFor="middleName" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                    Middle Name
                  </FieldLabel>
                  <FieldContent>
                    <Input
                      id="middleName"
                      type="text"
                      placeholder="Middle Name"
                      disabled
                      className="disabled:opacity-70 disabled:cursor-not-allowed"
                      {...register("middleName")}
                    />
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
                  <FieldLabel htmlFor="lastName" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                    Last Name
                  </FieldLabel>
                  <FieldContent>
                    <Input
                      id="lastName"
                      type="text"
                      placeholder="Last Name"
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
                transition={{ duration: 0.3, delay: 0.15 }}
              >
                <Field>
                  <FieldLabel htmlFor="email" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                    Email Address
                  </FieldLabel>
                  <FieldContent>
                    <Input
                      id="email"
                      type="email"
                      placeholder="e.g johndoe@yopmail.com"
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
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                <Field>
                  <FieldLabel htmlFor="phoneNumber" className="text-meristem-grey-400 dark:text-dark-200 font-light">
                    Phone Number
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
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <AnimatedFormField>
          <Field>
            <div className="flex items-start gap-3">
              <Checkbox
                id="termsAccepted"
                checked={termsAccepted}
                onCheckedChange={(checked) => setValue("termsAccepted", checked === true)}
                className="mt-0.5 border-meristem-grey-300 dark:border-meristem-grey-600"
              />
              <Label
                htmlFor="termsAccepted"
                className="inline cursor-pointer text-sm font-light leading-relaxed text-meristem-grey-600 dark:text-meristem-grey-200"
              >
                By proceeding, you agree to our{" "}
                <Link href="/terms" className="inline font-light text-dark-green-200 hover:underline">
                  Terms of Use
                </Link>{" "}
                and{" "}
                <Link href="/privacy-policy" className="inline font-light text-dark-green-200 hover:underline">
                  Privacy Policy
                </Link>
              </Label>
            </div>
            {errors.termsAccepted && <FieldError errors={[errors.termsAccepted]} />}
          </Field>
        </AnimatedFormField>

        <motion.div variants={staggerItem}>
          <Button
            type={bvnVerified ? "submit" : "button"}
            onClick={!bvnVerified ? handleVerifyBvn : undefined}
            className="mt-2 h-12 w-full rounded-md bg-meristem-green text-sm font-medium text-white hover:bg-meristem-green/90 disabled:bg-meristem-grey-175 disabled:opacity-100 dark:bg-dark-green-200 dark:text-white dark:hover:bg-dark-green-200/90 dark:disabled:bg-dark-350"
            disabled={!bvnVerified ? (bvnValue?.length !== 11 || !termsAccepted) : false}
          >
            Continue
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
              className="mt-2 h-12 w-full rounded-md bg-meristem-green text-sm font-medium text-white hover:bg-meristem-green/90 disabled:bg-meristem-grey-200 disabled:opacity-100 dark:bg-dark-green-200 dark:text-white dark:hover:bg-dark-green-200/90 dark:disabled:bg-dark-350"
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
  const [currentStep, setCurrentStep] = useState(1);
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const { mutate: signUp, isPending: isSignUpLoading } = useSignUp();
  const { mutate: sendOtp, isPending: isSendingOtp } = useSendOtp(OtpType.EMAIL_VERIFICATION);
  const setTempEmail = useAuthStore((state) => state.setTempEmail);
  const setTempPhone = useAuthStore((state) => state.setTempPhone);
  const setPasswordFlowType = useAuthStore((state) => state.setPasswordFlowType);

  const handleStep1Complete = (data: Step1Data) => {
    setStep1Data(data);
    setCurrentStep(2);
  };

  const handleStep2Submit = (data: Step2FormValues) => {
    if (!step1Data) return;

    signUp(
      {
        bvn: step1Data.bvn,
        email: step1Data.email,
        firstName: step1Data.firstName,
        middleName: step1Data.middleName,
        lastName: step1Data.lastName,
        phoneNumber: step1Data.phoneNumber,
        sourceOfIncome: data.sourceOfIncome,
        occupation: data.occupation,
        employerName: data.employerName,
        referralCode: data.referralCode || undefined,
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
          onComplete={handleStep1Complete}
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
