import { Suspense } from "react";
import { ExistingCustomerForm } from "@/components/onboarding/existing-customer-form";

export default function ExistingCustomerPage() {
  return (
    <Suspense>
      <ExistingCustomerForm />
    </Suspense>
  );
}
