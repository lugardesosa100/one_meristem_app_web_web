"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ShieldCheck, ChevronRight } from "lucide-react";
import {
  SimpleWillFormProvider,
  SimpleWillFormStepper,
  SimpleWillFormContent,
} from "./simple-will-form";
import { contentFadeIn } from "@/components/dashboard/animation-variants";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function SimpleWillContent() {
  const router = useRouter();

  const handleGoBack = () => {
    router.push("/trustees/estate-tools");
  };

  return (
    <SimpleWillFormProvider>
      <motion.div
        initial="initial"
        animate="animate"
        variants={contentFadeIn}
        className="space-y-6"
      >
        {/* Breadcrumb and Go Back Button */}
        <div className="flex items-center justify-between">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 sm:gap-2"
          >
            <Link
              href="/trustees/estate-tools"
              className="flex items-center text-meristem-grey-300 transition-colors hover:text-mtl-blue-400 dark:text-meristem-purple-50 dark:hover:text-mtl-blue-400"
            >
              <ShieldCheck className="size-4 sm:size-5" />
            </Link>
            <ChevronRight className="size-3.5 text-meristem-grey-300 sm:size-4 dark:text-meristem-purple-50" />
            <span className="text-xs font-medium text-mtl-blue-400 dark:text-[#81BAEE] sm:text-sm">
              Create a Simple Will
            </span>
          </nav>

          <Button
            type="button"
            variant="ghost"
            onClick={handleGoBack}
            className="text-meristem-grey-600 hover:text-meristem-grey-700 dark:text-meristem-grey-300 dark:hover:text-white"
          >
            Go back
          </Button>
        </div>

        {/* Stepper Section */}
        <div
          className="rounded-2xl bg-white p-6 dark:bg-dark-550 sm:p-8"
          style={{
            boxShadow: "0px 0px 4px 0px #00000026",
          }}
        >
          <SimpleWillFormStepper />
        </div>

        {/* Form Section */}
        <div
          className="rounded-2xl p-6 dark:border dark:border-dark-500 dark:bg-dark-700 sm:p-8"
          style={{
            backgroundColor: "#FFFFFF",
          }}
        >
          <SimpleWillFormContent />
        </div>
      </motion.div>
    </SimpleWillFormProvider>
  );
}
