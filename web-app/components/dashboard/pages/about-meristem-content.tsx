"use client";

import Image from "next/image";
import { motion } from "motion/react";
import {
  contentFadeIn,
  staggerChildren,
} from "@/components/dashboard/animation-variants";

const CARD_BOX_SHADOW =
  "0px 0px 0px 0px #00000003, 0px 12.73px 26.73px 0px #00000003, 0px 48.38px 48.38px 0px #00000003, 0px 109.48px 66.2px 0px #00000003, 0px 194.77px 77.65px 0px #00000000, 0px 304.25px 85.29px 0px #00000000";

export function AboutMeristemContent() {
  return (
    <motion.div
      className="w-full"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <div className="flex flex-col gap-6 md:flex-row md:items-stretch md:gap-8">
        <motion.div
          variants={contentFadeIn}
          className="order-2 w-full md:order-1 md:flex-1"
        >
          <div
            className="h-full rounded-2xl border border-meristem-grey-150 bg-white p-6 sm:p-8 dark:border-dark-300 dark:bg-dark-700"
            style={{ boxShadow: CARD_BOX_SHADOW }}
          >
            <h1 className="text-lg font-semibold text-meristem-grey-700 sm:text-xl dark:text-white">
              About Meristem
            </h1>

            <div className="mt-4 h-px w-full bg-meristem-grey-150 dark:bg-dark-300" />

            <div className="mt-6 space-y-5">
              <p className="text-sm leading-[1.7] text-meristem-grey-500 sm:text-[15px] dark:text-meristem-grey-300">
                With over 20 years of proven excellence, Meristem Securities
                Limited stands as a trusted financial partner to clients in
                Nigeria and across global markets.
              </p>

              <p className="text-sm leading-[1.7] text-meristem-grey-500 sm:text-[15px] dark:text-meristem-grey-300">
                Our success is built on a foundation of exceptional customer
                service, unparalleled financial expertise, and a distinctive
                workplace culture that fosters a team of high-achieving
                professionals. These pillars have helped us earn the confidence
                of our clients and position us as a leader in the investment and
                wealth management space.
              </p>

              <div className="text-sm leading-[1.7] text-meristem-grey-500 sm:text-[15px] dark:text-meristem-grey-300">
                <p>At the core of our operations is our founding promise:</p>
                <p className="italic">
                  &ldquo;Let&apos;s grow wealth for you.&rdquo;
                </p>
              </div>

              <p className="text-sm leading-[1.7] text-meristem-grey-500 sm:text-[15px] dark:text-meristem-grey-300">
                This guiding principle continues to shape how we serve, advise,
                and empower our clients — whether they&apos;re investing for
                growth, securing their future, or managing institutional
                portfolios.
              </p>

              <p className="text-sm leading-[1.7] text-meristem-grey-500 sm:text-[15px] dark:text-meristem-grey-300">
                At Meristem, we don&apos;t just manage money — we grow wealth,
                together.
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={contentFadeIn}
          className="order-1 w-full max-w-[500px] md:order-2 md:w-[380px] md:max-w-none md:shrink-0"
        >
          <div className="relative aspect-4/5 h-full w-full overflow-hidden rounded-2xl md:min-h-full">
            <Image
              src="/images/meristem-building.png"
              alt="Meristem Building"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 500px, 380px"
              priority
            />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
