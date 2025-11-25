import { SetPasswordForm } from "@/components/onboarding/set-password-form";
import { OnboardingPageContent } from "@/components/onboarding/onboarding-page-content";
import Link from "next/link";

export default function SetPasswordPage() {
  return (
    <OnboardingPageContent
      leftContent={
        <>
          <p className="text-2xl font-medium text-meristem-grey-600 dark:text-[#F2F2F2] 2xl:text-5xl">
            Set Your Password
          </p>
          <p className="text-sm text-meristem-grey-200 dark:text-meristem-grey-200 2xl:text-lg">
            Secure your account with a strong password
          </p>
        </>
      }
      rightContent={
        <>
          <SetPasswordForm />
          <div className="mt-8 text-center lg:text-right">
            <p className="text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
              Already have an account?{" "}
              <Link
                href="/sign-in"
                className="font-medium text-meristem-green hover:underline dark:text-meristem-green-300"
              >
                Sign in
              </Link>
            </p>
          </div>
        </>
      }
    />
  );
}

