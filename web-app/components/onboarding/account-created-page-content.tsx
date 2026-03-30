"use client";

import { Button } from "@/components/ui/button";
import { motion } from "motion/react";
import { ThumbsUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Confetti from "react-confetti";
import { useOnboardingContext } from "./onboarding-layout-client";
import { fadeIn, scaleIn } from "./animation-variants";

export function AccountCreatedPageContent() {
  const router = useRouter();
  const { setLeftContent } = useOnboardingContext();
  const [windowDimensions, setWindowDimensions] = useState({
    width: 0,
    height: 0,
  });
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    setLeftContent(null);

    const updateDimensions = () => {
      setWindowDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);

    const timer = setTimeout(() => {
      setShowConfetti(false);
    }, 5000);

    return () => {
      window.removeEventListener("resize", updateDimensions);
      clearTimeout(timer);
    };
  }, [setLeftContent]);

  return (
    <>
      {showConfetti && (
        <Confetti
          width={windowDimensions.width}
          height={windowDimensions.height}
          recycle={false}
          numberOfPieces={200}
          gravity={0.3}
          colors={[
            "#9253a1",
            "#e87a5d",
            "#fbb255",
            "#00643c",
            "#009E5D",
            "#ffffff",
          ]}
        />
      )}
      <div className="flex min-h-full w-full items-center justify-center px-6 py-12 lg:px-0">
        <motion.div
          className="flex w-full max-w-md flex-col items-center justify-center space-y-8 text-center"
          initial="initial"
          animate="animate"
        >
          <motion.div
            className="relative"
            variants={scaleIn}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <motion.div
              className="relative flex size-32 items-center justify-center rounded-full bg-meristem-grey-100 dark:bg-dark-600"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 15,
                delay: 0.3,
              }}
            >
              <ThumbsUp className="size-16 fill-meristem-green text-meristem-green dark:fill-dark-green-200 dark:text-dark-green-200 stroke-meristem-green dark:stroke-dark-green-200" />
            </motion.div>
          </motion.div>

          <motion.div
            className="space-y-6"
            variants={fadeIn}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <h1 className="text-2xl font-medium text-meristem-grey-500 dark:text-dark-100 2xl:text-2xl">
              Profile created! 🎉
            </h1>
            <p className="text-sm font-light text-meristem-grey-400 dark:text-meristem-grey-300">
              Your profile has been created successfully.
              Complete your profile to start investing.
            </p>

            <Button
              onClick={() => router.push("/sign-in")}
              className="w-full rounded-md bg-meristem-green text-sm font-medium text-white hover:bg-meristem-green/90 dark:bg-dark-green-200 dark:text-white dark:hover:bg-dark-green-200/90 h-12"
            >
              Login
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </>
  );
}
