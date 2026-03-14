"use client";

import { SetPasswordForm } from "./set-password-form";
import { FormPanel } from "./form-panel";
import Link from "next/link";
import { useAuthStore } from "@/store";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";

export function SetPasswordPageContent() {
  const passwordFlowType = useAuthStore((state) => state.passwordFlowType);
  const tempEmail = useAuthStore((state) => state.tempEmail);
  const router = useRouter();
  const [isReady, setIsReady] = useState(
    () => !!(tempEmail && passwordFlowType)
  );
  const checkCount = useRef(0);

  useEffect(() => {
    if (isReady) return;

    const checkState = () => {
      checkCount.current += 1;
      const state = useAuthStore.getState();

      if (state.tempEmail && state.passwordFlowType) {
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
