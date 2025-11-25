import { ForgotPasswordForm } from "@/components/onboarding/forgot-password-form";
import { OnboardingPageContent } from "@/components/onboarding/onboarding-page-content";

export default function ForgotPasswordPage() {
  return (
    <OnboardingPageContent
      leftContent={
        <>
          <p className="text-2xl font-medium text-meristem-grey-600 dark:text-[#F2F2F2] 2xl:text-5xl">
            Forgot Password
          </p>
          <p className="text-sm text-meristem-grey-200 dark:text-meristem-grey-200 2xl:text-lg">
            A password reset code will be sent to the email address entered
            below.
          </p>
        </>
      }
      rightContent={<ForgotPasswordForm />}
    />
  );
}

