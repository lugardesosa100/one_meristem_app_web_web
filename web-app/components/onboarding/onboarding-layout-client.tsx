"use client";

import { ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { ReactNode, createContext, useContext, useState } from "react";
import { fadeInUp, slideInLeft, slideInRight } from "./animation-variants";

type FormSide = "right" | "left";

interface OnboardingContextValue {
  leftContent: ReactNode | null;
  setLeftContent: (content: ReactNode | null) => void;
  formSide: FormSide;
  setFormSide: (side: FormSide) => void;
  hideFooter: boolean;
  setHideFooter: (hide: boolean) => void;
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

export function OnboardingLayoutClient({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const [leftContent, setLeftContent] = useState<ReactNode | null>(null);
  const [formSide, setFormSide] = useState<FormSide>("right");
  const [hideFooter, setHideFooter] = useState(false);

  return (
    <OnboardingContext.Provider value={{ leftContent, setLeftContent, formSide, setFormSide, hideFooter, setHideFooter }}>
      {leftContent === null && formSide === "right" && (
        <div className="relative z-10 flex flex-1 flex-col w-full">
          {children}
          {!hideFooter && footer && <div className="w-full px-4 pb-4">{footer}</div>}
        </div>
      )}

      {leftContent !== null && formSide === "right" && (
        <>
        <div className="relative z-10 flex flex-1 flex-col">
          <div className="flex items-center justify-between px-6 py-4 lg:px-12">
            <div />
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link
                href="/customer-preference"
                className="flex items-center bg-neutral-800/30 rounded-md py-3 px-4 gap-2 text-sm font-medium text-white/80 transition-colors hover:text-white"
              >
                <ArrowLeft className="size-4" />
                Back to website
              </Link>
            </motion.div>
          </div>

          <div className="flex flex-1 flex-col lg:flex-row lg:items-stretch">
            <motion.div
              className="flex flex-1 flex-col items-start text-left px-6 xs:items-center xs:text-center lg:items-start lg:text-left lg:pl-[195px] lg:pr-0 lg:pb-8"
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
                  src="/images/One-meristem-logo-green.png"
                  alt="Meristem Logo"
                  width={160}
                  height={38}
                  priority
                />
              </motion.div>
              <motion.div
                className="space-y-4 w-full flex-1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                {leftContent}
              </motion.div>

              {footer && <div className="hidden lg:block w-full mt-8">{footer}</div>}
            </motion.div>

            <motion.div
              className="flex flex-1 items-start justify-center px-6 py-12 lg:pr-[88px] lg:pl-0 lg:py-24"
              {...slideInRight}
            >
              <motion.div
                className="w-full max-w-xl"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                {children}
              </motion.div>
            </motion.div>
          </div>
        </div>
        {footer && <div className="w-full px-4 pb-4 lg:hidden">{footer}</div>}
        </>
      )}

      {formSide === "left" && (
        <div className="relative z-10 flex flex-1 flex-col">
          <div className="flex items-center justify-between px-4 py-4 lg:hidden">
            <Link
              href="/customer-preference"
              className="flex items-center bg-neutral-800/30 rounded-md py-3 px-4 gap-2 text-sm font-medium text-white/80 transition-colors hover:text-white"
            >
              <ArrowLeft className="size-4" />
              Back to website
            </Link>

            <Image
              src="/images/One-meristem-logo-green.png"
              alt="Meristem Logo"
              width={120}
              height={29}
              priority
            />
          </div>

          <div className="flex flex-1 flex-col lg:flex-row">
            <motion.div
              className="flex w-full flex-col lg:w-[40%]"
              {...slideInLeft}
            >
              <div className="flex flex-1 flex-col overflow-y-auto px-4 py-4 lg:px-8 lg:py-4">
                <motion.div
                  className="flex w-full flex-1 flex-col"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  {children}
                </motion.div>
              </div>
            </motion.div>

            <motion.div
              className="relative hidden flex-1 flex-col justify-between p-4 lg:flex"
              {...slideInRight}
            >
              <div className="flex w-full items-start justify-between">
                <Link
                  href="/customer-preference"
                  className="flex items-center bg-neutral-800/30 rounded-md py-4 px-6 gap-2 text-sm font-medium text-white/80 transition-colors hover:text-white"
                >
                  <ArrowLeft className="size-4" />
                  Back to website
                </Link>

                <Image
                  src="/images/One-meristem-logo-green.png"
                  alt="Meristem Logo"
                  width={160}
                  height={38}
                  className="mt-16"
                  priority
                />
              </div>

              <motion.div
                className="flex flex-1 flex-col items-end justify-center text-right"
                {...fadeInUp}
                transition={{ ...fadeInUp.transition, delay: 0.2 }}
              >
                <h2 className="text-6xl font-semibold leading-[1.1] text-white lg:text-8xl xl:text-8xl">
                  Invest.
                  <br />
                  Advance.
                  <br />
                  Thrive.
                </h2>
              </motion.div>

              {footer && <div className="w-full">{footer}</div>}
            </motion.div>
          </div>

          {footer && <div className="w-full px-4 pb-4 lg:hidden">{footer}</div>}
        </div>
      )}
    </OnboardingContext.Provider>
  );
}
