"use client";

import { ReactNode, createContext, useContext, useState, useEffect } from "react";
import Image from "next/image";

interface OnboardingContextValue {
  leftContent: ReactNode | null;
  setLeftContent: (content: ReactNode | null) => void;
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function useOnboardingContext() {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error("useOnboardingContext must be used within OnboardingLayoutClient");
  }
  return context;
}

export function OnboardingLayoutClient({
  children,
}: {
  children: ReactNode;
}) {
  const [leftContent, setLeftContent] = useState<ReactNode | null>(null);

  return (
    <OnboardingContext.Provider value={{ leftContent, setLeftContent }}>
      <div className="relative z-10 flex min-h-screen flex-col lg:flex-row lg:items-start">
        <div className="flex flex-1 flex-col items-start text-left px-6 py-12 xs:items-center xs:text-center lg:items-start lg:text-left lg:pl-[195px] lg:pr-0 lg:py-36">
          <div className="mb-8 lg:mb-12">
            <Image
              src="/images/meristem-logo-light.svg"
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
          <div className="space-y-4 w-full">
            {leftContent}
          </div>
        </div>

        <div className="flex flex-1 items-start justify-center px-6 py-12 lg:pr-[88px] lg:pl-0 lg:py-36">
          <div className="w-full max-w-xl">{children}</div>
        </div>
      </div>
    </OnboardingContext.Provider>
  );
}
