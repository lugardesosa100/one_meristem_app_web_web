"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";

const FAQS = [
  {
    question: "Is there a free trial available?",
    answer:
      "Yes, you can try us for free for 30 days. If you want, we'll provide you with a free, personalized 30-minute onboarding call to get you up and running as soon as possible.",
  },
  {
    question: "Can I change my plan later?",
    answer:
      "Absolutely. You can upgrade or downgrade your plan at any time from your account settings — changes take effect on your next billing cycle.",
  },
  {
    question: "What is your cancellation policy?",
    answer:
      "You can cancel at any time with no cancellation fees. Your account will remain active until the end of your current billing period.",
  },
  {
    question: "Can other info be added to an invoice?",
    answer:
      "Yes, you can add a purchase order number, business address, and other details to your invoices from the billing section of your settings.",
  },
  {
    question: "How does billing work?",
    answer:
      "You're billed automatically at the start of each billing cycle using your default payment method on file. You can view and download past invoices at any time.",
  },
  {
    question: "How do I change my account email?",
    answer:
      "Head to Settings, then update the email address under your Basic Information. You'll need to verify the new address before the change takes effect.",
  },
];

function getSubsidiaryPrefix(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl";
  if (pathname?.startsWith("/trustees")) return "/trustees";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl";
  return "/mwml";
}

export function FaqsContent() {
  const pathname = usePathname();
  const prefix = getSubsidiaryPrefix(pathname);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <motion.div
      className="mx-auto w-full max-w-2xl space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn} className="text-center">
        <h1 className="text-2xl font-semibold text-meristem-grey-700 dark:text-white">Frequently asked questions</h1>
        <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">
          Everything you need to know about the product and billing.
        </p>
      </motion.div>

      <motion.div variants={contentFadeIn} className="divide-y divide-meristem-grey-150 dark:divide-dark-500">
        {FAQS.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div key={faq.question} className="py-4">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex w-full items-center justify-between gap-4 text-left"
              >
                <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">{faq.question}</span>
                {isOpen ? (
                  <Minus className="size-4 shrink-0 text-meristem-grey-400 dark:text-dark-200" />
                ) : (
                  <Plus className="size-4 shrink-0 text-meristem-grey-400 dark:text-dark-200" />
                )}
              </button>
              <div className={cn("grid transition-all", isOpen ? "mt-2 grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                <p className="overflow-hidden text-sm leading-relaxed text-meristem-grey-500 dark:text-dark-200">
                  {faq.answer}
                </p>
              </div>
            </div>
          );
        })}
      </motion.div>

      <motion.div
        variants={contentFadeIn}
        className="rounded-2xl bg-meristem-grey-75 p-6 text-center dark:bg-dark-600"
      >
        <p className="text-base font-semibold text-meristem-grey-700 dark:text-white">Still have questions?</p>
        <p className="mt-1 text-sm text-meristem-grey-500 dark:text-dark-200">
          Can&apos;t find the answer you&apos;re looking for? Please chat to our customer experience team
        </p>
        <a
          href={`${prefix}/contact`}
          className="mt-4 inline-block rounded-lg bg-meristem-grey-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-meristem-grey-800 dark:bg-dark-500 dark:hover:bg-dark-400"
        >
          Get in touch
        </a>
      </motion.div>
    </motion.div>
  );
}
