"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { OnboardingFooter } from "@/components/onboarding/onboarding-footer";
import { useOnboardingContext } from "@/components/onboarding/onboarding-layout-client";
import { useSecondaryUserDetails } from "@/hooks/use-auth";
import { useAuthStore } from "@/store";
import { ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { toast } from "sonner";

export function SecondaryOnboardingPageContent() {
  const router = useRouter();
  const urlParams = useMemo(() => {
    if (typeof window === "undefined") return null;
    return new URLSearchParams(window.location.search);
  }, []);
  const email = urlParams?.get("email") ?? null;
  const key = urlParams?.get("key") ?? null;

  const { setHideFooter } = useOnboardingContext();
  const {
    setOnboarding,
    setPasswordFlowType,
    setTempBvn,
    setTempEmail,
  } = useAuthStore();

  const { mutate: getSecDetails, isPending, isError } = useSecondaryUserDetails();
  const hasFetched = useRef(false);

  useLayoutEffect(() => {
    setHideFooter(true);
    return () => setHideFooter(false);
  }, [setHideFooter]);

  useEffect(() => {
    if (!email || !key) {
      toast.error("Invalid link. Please check your email for the correct link.");
      return;
    }

    if (hasFetched.current) return;
    hasFetched.current = true;

    getSecDetails(
      { email, key },
      {
        onSuccess: (response) => {
          // response.message contains the BVN
          const bvn = response.message;
          setOnboarding(true);
          setPasswordFlowType("secondary-joint-account");
          setTempBvn(bvn);
          setTempEmail(email);

          router.push("/verify-identity");
        },
        onError: () => {
          // Error toast is handled by the hook
        },
      }
    );
  }, [email, key, getSecDetails, setOnboarding, setPasswordFlowType, setTempBvn, setTempEmail, router]);

  if (!email || !key) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-4 lg:px-12 lg:py-8">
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
          <div className="mb-6 flex justify-end">
            <Image
              src="/svgs/one-meristem-logo.svg"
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
          <div className="text-center space-y-4">
            <h1 className="text-xl font-medium text-meristem-grey-650 dark:text-dark-50">
              Invalid Link
            </h1>
            <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
              This link is invalid or has expired. Please check your email for the correct invitation link.
            </p>
            <Button
              onClick={() => router.push("/customer-preference")}
              className="w-full rounded-md bg-meristem-green text-sm font-medium text-white hover:bg-meristem-green/90 dark:bg-dark-green-200 dark:text-white dark:hover:bg-dark-green-200/90 h-12"
            >
              Go to Home
            </Button>
          </div>
        </motion.div>

        <div className="mt-auto w-full max-w-4xl pt-6">
          <OnboardingFooter variant="overlay" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-4 lg:px-12 lg:py-8">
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
        <div className="mb-6 flex justify-end">
          <Image
            src="/svgs/one-meristem-logo.svg"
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

        {isPending && (
          <div className="flex flex-col items-center space-y-4 py-8">
            <Spinner className="size-8 text-meristem-green dark:text-dark-green-200" />
            <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
              Verifying your invitation...
            </p>
          </div>
        )}

        {isError && (
          <div className="text-center space-y-4">
            <h1 className="text-xl font-medium text-meristem-grey-650 dark:text-dark-50">
              Verification Failed
            </h1>
            <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
              We couldn&apos;t verify your invitation. The link may have expired or is invalid.
            </p>
            <Button
              onClick={() => {
                hasFetched.current = false;
                getSecDetails(
                  { email, key },
                  {
                    onSuccess: (response) => {
                      const bvn = response.message;
                      setOnboarding(true);
                      setPasswordFlowType("secondary-joint-account");
                      setTempBvn(bvn);
                      setTempEmail(email);
                      router.push("/verify-identity");
                    },
                  }
                );
              }}
              className="w-full rounded-md bg-meristem-green text-sm font-medium text-white hover:bg-meristem-green/90 dark:bg-dark-green-200 dark:text-white dark:hover:bg-dark-green-200/90 h-12"
            >
              Try Again
            </Button>
          </div>
        )}
      </motion.div>

      <div className="mt-auto w-full max-w-4xl pt-6">
        <OnboardingFooter variant="overlay" />
      </div>
    </div>
  );
}
