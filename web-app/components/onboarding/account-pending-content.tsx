"use client";

import { FormPanel } from "@/components/onboarding/form-panel";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store";
import { motion } from "motion/react";
import { Clock } from "lucide-react";

export function AccountPendingContent() {
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    window.location.href = "/sign-in";
  };

  return (
    <FormPanel>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center justify-center gap-6 py-8 text-center"
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 dark:bg-amber-950/30">
          <Clock className="h-8 w-8 text-amber-500" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-medium text-meristem-grey-700 dark:text-dark-50">
            Account Verification in Progress
          </h1>
          <p className="mx-auto max-w-sm text-sm font-light leading-relaxed text-meristem-grey-400 dark:text-meristem-grey-300">
            Your account is currently being verified. This process may take a
            few moments. Please check back shortly.
          </p>
        </div>

        <Button
          type="button"
          onClick={handleLogout}
          className="mt-4 h-12 w-full rounded-md bg-meristem-green text-sm font-medium text-white hover:bg-meristem-green/90 dark:bg-dark-green-200 dark:text-white dark:hover:bg-dark-green-200/90"
        >
          Back to Sign In
        </Button>
      </motion.div>
    </FormPanel>
  );
}
