"use client";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useUpdatePhone, useSendOtp } from "@/hooks/use-auth";
import { MessageMedium, OtpType } from "@/lib/enums";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import * as z from "zod";
import { AnimatedFormField } from "./animated-form";
import { staggerItem } from "./animation-variants";
import { FormPanel } from "./form-panel";
import { PhoneNumberInput } from "@/components/ui/phone-number-input";

const changePhoneSchema = z.object({
  phoneNumber: z.string().min(10, "Please enter a valid phone number"),
});

type ChangePhoneFormValues = z.infer<typeof changePhoneSchema>;

export function ChangePhonePageContent() {
  const router = useRouter();
  const { mutate: updatePhone, isPending: isUpdatingPhone } = useUpdatePhone();
  const { mutate: sendOtp } = useSendOtp(OtpType.ONBOARDING_VERIFICATION, MessageMedium.SMS);

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ChangePhoneFormValues>({
    resolver: zodResolver(changePhoneSchema),
  });

  const onSubmit = (data: ChangePhoneFormValues) => {
    updatePhone(
      {
        phoneNumber: data.phoneNumber,
      },
      {
        onSuccess: () => {
          sendOtp({ recipient: data.phoneNumber });
          router.push("/verify-phone");
        },
      }
    );
  };

  return (
    <FormPanel>
      <div className="mb-6 space-y-2">
        <h1 className="text-2xl font-semibold text-meristem-grey-700 dark:text-dark-50">
          Change Phone Number
        </h1>
        <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
          Please make sure you enter a valid phone number this time around
        </p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <AnimatedFormField>
            <Field>
              <FieldLabel
                htmlFor="phoneNumber"
                className="text-meristem-grey-400 dark:text-dark-200"
              >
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
          </AnimatedFormField>

          <motion.div variants={staggerItem}>
            <Button
              type="submit"
              className="mt-2 w-full rounded-md bg-meristem-green text-sm font-medium text-white hover:bg-meristem-green/90 disabled:bg-meristem-grey-200 dark:bg-dark-green-200 dark:text-white dark:hover:bg-dark-green-200/90 dark:disabled:bg-dark-350 disabled:opacity-100 h-12"
              disabled={isUpdatingPhone}
            >
              {isUpdatingPhone ? (
                <>
                  <Spinner className="size-4" />
                  Updating...
                </>
              ) : (
                "Continue"
              )}
            </Button>
          </motion.div>
        </FieldGroup>
      </form>
    </FormPanel>
  );
}
