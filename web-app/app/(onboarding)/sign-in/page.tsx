import { SignInForm } from "@/components/onboarding/sign-in-form";
import { OnboardingPageContent } from "@/components/onboarding/onboarding-page-content";
import Link from "next/link";

export default function SignInPage() {
  return (
    <OnboardingPageContent
      leftContent={
        <>
          <p className="text-2xl font-medium text-meristem-grey-600 dark:text-[#F2F2F2] 2xl:text-5xl">
            Sign in to continue
          </p>
          <p className="text-sm text-meristem-grey-200 dark:text-meristem-grey-200 2xl:text-lg">
            Enter your details to continue where you left off
          </p>
        </>
      }
      rightContent={
        <>
          <SignInForm />
          <div className="mt-8 text-center lg:text-right">
            <p className="text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
              New here?{" "}
              <Link
                href="/sign-up"
                className="font-medium text-meristem-green hover:underline dark:text-meristem-green-300"
              >
                Create an account
              </Link>
            </p>
          </div>
        </>
      }
    />
  );
}
