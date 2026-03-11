"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { ReactNode, createContext, useContext, useState } from "react";
import { slideInLeft, slideInRight } from "./animation-variants";

interface OnboardingContextValue {
  leftContent: ReactNode | null;
  setLeftContent: (content: ReactNode | null) => void;
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function useOnboardingContext() {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error(
      "useOnboardingContext must be used within OnboardingLayoutClient"
    );
  }
  return context;
}

export function OnboardingLayoutClient({ children }: { children: ReactNode }) {
  const [leftContent, setLeftContent] = useState<ReactNode | null>(null);

  return (
    <OnboardingContext.Provider value={{ leftContent, setLeftContent }}>
      <div className="relative z-10 flex flex-1 flex-col lg:flex-row lg:items-start">
        {leftContent !== null && (
          <motion.div
            className="flex flex-1 flex-col items-start text-left px-6 py-12 xs:items-center xs:text-center lg:items-start lg:text-left lg:pl-[195px] lg:pr-0 lg:py-36"
            {...slideInLeft}
          >
            <motion.div
              className="mb-8 lg:mb-12"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: 0.5,
                delay: 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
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
            </motion.div>
            <motion.div
              className="space-y-4 w-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              {leftContent}
            </motion.div>
          </motion.div>
        )}

        <motion.div
          className={`flex ${
            leftContent === null
              ? "flex-1 flex-col w-full"
              : "flex-1 items-start justify-center px-6 py-12 lg:pr-[88px] lg:pl-0 lg:py-36"
          }`}
          {...slideInRight}
        >
          {leftContent === null ? (
            children
          ) : (
            <motion.div
              className="w-full max-w-xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          )}
        </motion.div>
      </div>
    </OnboardingContext.Provider>
  );
}
