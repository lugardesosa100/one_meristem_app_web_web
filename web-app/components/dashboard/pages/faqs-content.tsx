"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { contentFadeIn, staggerChildren } from "@/components/dashboard/animation-variants";
import { FAQS_BY_SUBSIDIARY, type FaqSubsidiary } from "@/data/faqs-data";

function getSubsidiaryPrefix(pathname: string | null): string {
  if (pathname?.startsWith("/msbl")) return "/msbl";
  if (pathname?.startsWith("/trustees")) return "/trustees";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl";
  return "/mwml";
}

function getSubsidiaryId(pathname: string | null): FaqSubsidiary {
  if (pathname?.startsWith("/msbl")) return "msbl";
  if (pathname?.startsWith("/trustees")) return "trustees";
  if (pathname?.startsWith("/mrpsl")) return "mrpsl";
  return "mwml";
}

export function FaqsContent() {
  const pathname = usePathname();
  const prefix = getSubsidiaryPrefix(pathname);
  const categories = FAQS_BY_SUBSIDIARY[getSubsidiaryId(pathname)];
  const [openKey, setOpenKey] = useState<string | null>(
    categories[0] ? `${categories[0].category}-0` : null
  );

  return (
    <motion.div
      className="mx-auto w-full max-w-2xl space-y-8"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.div variants={contentFadeIn} className="text-center">
        <h1 className="text-2xl font-semibold text-meristem-grey-700 dark:text-white">Frequently asked questions</h1>
        <p className="mt-1 text-sm text-meristem-grey-400 dark:text-dark-200">
          Everything you need to know about your account and our services.
        </p>
      </motion.div>

      {categories.map((category) => (
        <motion.div key={category.category} variants={contentFadeIn} className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-meristem-grey-400 dark:text-dark-200">
            {category.category}
          </h2>
          <div className="divide-y divide-meristem-grey-150 dark:divide-dark-500">
            {category.items.map((faq, index) => {
              const key = `${category.category}-${index}`;
              const isOpen = openKey === key;
              return (
                <div key={key} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenKey(isOpen ? null : key)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span className="text-sm font-medium text-meristem-grey-700 dark:text-white">
                      {faq.question}
                    </span>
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
          </div>
        </motion.div>
      ))}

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
