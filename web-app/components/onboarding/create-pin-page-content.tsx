"use client";

import { CreatePinForm } from "@/components/onboarding/create-pin-form";
import { OnboardingFooter } from "@/components/onboarding/onboarding-footer";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function CreatePinPageContent() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Image
        src="/images/sky-background.jpg"
        alt=""
        fill
        priority
        className="absolute inset-0 z-0 object-cover"
      />
      <div className="absolute inset-0 z-[1] bg-black/10" />

      <div className="relative z-10 flex flex-1 flex-col">
        {/* Back to website */}
        <div className="px-6 pt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-neutral-800/30 rounded-md py-3 px-4 text-sm font-medium text-white/80  hover:text-white transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to website
          </Link>
        </div>

        {/* Centered card */}
        <div className="flex flex-1 items-center justify-center px-4 py-8">
          <div className="w-full max-w-[540px] rounded-[20px] border border-neutral-50 bg-neutral-50 dark:bg-dark-700 dark:border-dark-300 px-6 sm:px-10 pt-10 sm:pt-14 pb-8 sm:pb-12">
            {/* Logo */}
            <div className="mb-4 flex justify-end">
              <Image
                src="/images/meristem-logo-light.svg"
                alt="Meristem Logo"
                width={160}
                height={48}
                className="dark:hidden"
              />
              <Image
                src="/images/meristem-logo-dark.svg"
                alt="Meristem Logo"
                width={160}
                height={48}
                className="hidden dark:block"
              />
            </div>

            <CreatePinForm />
          </div>
        </div>

        {/* Centered footer */}
        <div className="flex justify-center px-4 pb-4">
          <div className="w-full max-w-[940px]">
            <OnboardingFooter variant="overlay" />
          </div>
        </div>
      </div>
    </div>
  );
}
