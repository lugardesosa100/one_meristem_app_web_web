import { Suspense } from "react";
import { SignInForm } from "@/components/onboarding/sign-in-form";

export default function SignInPage() {
  return (
    <Suspense>
      <SignInForm />
    </Suspense>
  );
}
