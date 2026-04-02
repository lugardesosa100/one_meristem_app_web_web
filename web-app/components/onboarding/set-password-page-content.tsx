"use client";

import { SetPasswordForm } from "./set-password-form";
import { FormPanel } from "./form-panel";
import { OnboardingFooter } from "./onboarding-footer";
import { useOnboardingContext } from "./onboarding-layout-client";

import { staggerContainer } from "./animation-variants";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import { motion } from "motion/react";
import { useAuthStore } from "@/store";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useState, useRef } from "react";

export function SetPasswordPageContent() {
  const passwordFlowType = useAuthStore((state) => state.passwordFlowType);
  const tempEmail = useAuthStore((state) => state.tempEmail);
  const router = useRouter();
  const [isReady, setIsReady] = useState(
    () => passwordFlowType === "existing-customer" || passwordFlowType === "secondary-joint-account"
      ? !!passwordFlowType
      : !!(tempEmail && passwordFlowType)
  );
  const checkCount = useRef(0);

  useEffect(() => {
    if (isReady) return;

    const checkState = () => {
      checkCount.current += 1;
      const state = useAuthStore.getState();

      const hasRequiredState = state.passwordFlowType === "existing-customer" || state.passwordFlowType === "secondary-joint-account"
        ? !!state.passwordFlowType
        : !!(state.tempEmail && state.passwordFlowType);

      if (hasRequiredState) {
        setIsReady(true);
      } else if (checkCount.current >= 5) {
        router.replace("/sign-up");
      } else {
        setTimeout(checkState, 200);
      }
    };

    const timeoutId = setTimeout(checkState, 100);
    return () => clearTimeout(timeoutId);
  }, [router, isReady]);

  if (!isReady) {
    return null;
  }

  if (passwordFlowType === "existing-customer" || passwordFlowType === "secondary-joint-account") {
    return <CentralizedSetPassword />;
  }

  return (
    <FormPanel>
      <SetPasswordForm />
      <div className="mt-8 text-center">
        <p className="text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-medium text-meristem-green hover:underline dark:text-dark-green-200"
          >
            Sign in
          </Link>
        </p>
      </div>
    </FormPanel>
  );
}

function CentralizedSetPassword() {
  const { setHideFooter } = useOnboardingContext();

  useLayoutEffect(() => {
    setHideFooter(true);
    return () => setHideFooter(false);
  }, [setHideFooter]);

  return (
    <div className="flex flex-1 flex-col items-center px-4 py-4 lg:px-12 lg:py-8">
      <div className="flex w-full items-center justify-start mb-6">
        <Link
          href="/customer-preference"
          className="flex items-center bg-neutral-800/30 rounded-md py-3 px-4 gap-2 text-sm font-medium text-white/80 transition-colors hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Back to website
        </Link>
      </div>

      <motion.div
        className="w-full max-w-lg rounded-lg border-meristem-grey-200 bg-white p-6 shadow-lg dark:bg-dark-700 lg:p-10"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          <div className="mb-6 flex justify-end">
            <Image
              src="/images/meristem-logo-light.svg"
              alt="Meristem Logo"
              width={150}
              height={40}
              className="hidden dark:block"
              priority
            />
            <Image
              src="/images/meristem-logo-dark.svg"
              alt="Meristem Logo"
              width={150}
              height={40}
              className="dark:hidden"
              priority
            />
          </div>

          <SetPasswordForm />
        </motion.div>
      </motion.div>

      <div className="mt-auto w-full max-w-4xl pt-6">
        <OnboardingFooter variant="overlay" />
      </div>
    </div>
  );
}
