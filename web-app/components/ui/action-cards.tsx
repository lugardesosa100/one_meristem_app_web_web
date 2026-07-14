"use client";

import { ArrowDown, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Link from "next/link";
import { type ReactNode, useState } from "react";

import { useIsMobile } from "@/hooks/use-mobile";
import {
  cardExpandTransition,
  cardHoverLift,
  iconRotateDown,
  iconRotateUpRight,
  optionsReveal,
} from "@/components/onboarding/animation-variants";

interface OptionItem {
  label: string;
  href: string;
  icon: ReactNode;
}

interface CollapsibleCardProps {
  title: string;
  options: OptionItem[];
  onOptionClick?: (option: OptionItem) => void;
}

interface NonCollapsibleCardProps {
  title: string;
  href: string;
}

interface ExistingCustomerOption {
  label: string;
  href: string;
}

interface ExistingCustomerCardProps {
  title: string;
  subtitle?: string;
  options: ExistingCustomerOption[];
  onOptionClick?: (option: ExistingCustomerOption) => void;
}

const cardBase =
  "relative overflow-hidden rounded-lg bg-white/90 backdrop-blur-sm shadow-sm transition-shadow hover:shadow-md";

const iconCircle =
  "flex size-11 items-center justify-center rounded-full border border-meristem-grey-200/50";

const patternStyle = {
  backgroundImage: "url('/svgs/card-graphics.svg')",
  backgroundSize: "cover",
  backgroundPosition: "center",
};

export function CollapsibleCard({ title, options, onOptionClick }: CollapsibleCardProps) {
  const [expanded, setExpanded] = useState(false);
  const isMobile = useIsMobile();
  const collapsedHeight = isMobile ? 160 : 220;
  const expandedHeight = isMobile ? 120 : 160;

  return (
    <div
      className="group flex flex-col gap-2.5"
      onClick={() => setExpanded((prev) => !prev)}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <motion.div
        className={`${cardBase} cursor-pointer`}
        animate={{
          height: expanded ? expandedHeight : collapsedHeight,
        }}
        transition={cardExpandTransition}
        style={{ height: collapsedHeight }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={patternStyle}
        />

        <div className="relative z-10 flex h-full flex-col justify-between p-6">
          <div className="flex justify-end">
            <div className={iconCircle}>
              <AnimatePresence mode="wait" initial={false}>
                {expanded ? (
                  <motion.div key="down" {...iconRotateDown}>
                    <ArrowDown className="size-5 text-meristem-grey-400" />
                  </motion.div>
                ) : (
                  <motion.div key="upright" {...iconRotateUpRight}>
                    <ArrowUpRight className="size-5 text-meristem-grey-400" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <h3 className="text-xl font-medium tracking-tight text-meristem-grey-700 sm:text-2xl">
            {title}
          </h3>
        </div>
      </motion.div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            className="flex items-center gap-2.5"
            {...optionsReveal}
          >
            {options.map((option) => (
              <Link
                key={option.label}
                href={option.href}
                onClick={
                  onOptionClick
                    ? (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onOptionClick(option);
                      }
                    : undefined
                }
                // bg-neutral-800/30
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border-neutral-800/30 px-6 py-3 text-sm font-light text-white backdrop-blur-[4px] transition-colors hover:bg-neutral-800/40 bg-dark-750"
              >
                <span className="flex size-8 border rounded-full p-1 border-neutral-800 items-center justify-center">
                  {option.icon}
                </span>
                {option.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function NonCollapsibleCard({ title, href }: NonCollapsibleCardProps) {
  return (
    <Link href={href} className="block">
      <motion.div
        className={`${cardBase} cursor-pointer h-[160px] sm:h-[220px]`}
        {...cardHoverLift}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={patternStyle}
        />

        <div className="relative z-10 flex h-full flex-col justify-between p-6">
          <div className="flex justify-end">
            <div className={iconCircle}>
              <ArrowUpRight className="size-5 text-meristem-grey-400" />
            </div>
          </div>

          <h3 className="text-xl font-medium tracking-tight text-meristem-grey-700 sm:text-2xl">
            {title}
          </h3>
        </div>
      </motion.div>
    </Link>
  );
}

export function ExistingCustomerCard({ title, subtitle, options, onOptionClick }: ExistingCustomerCardProps) {
  const [expanded, setExpanded] = useState(false);
  const isMobile = useIsMobile();
  const collapsedHeight = isMobile ? 160 : 220;
  const expandedHeight = isMobile ? 120 : 160;

  return (
    <div
      className="group flex flex-col gap-2.5"
      onClick={() => setExpanded((prev) => !prev)}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <motion.div
        className={`${cardBase} cursor-pointer`}
        animate={{
          height: expanded ? expandedHeight : collapsedHeight,
        }}
        transition={cardExpandTransition}
        style={{ height: collapsedHeight }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={patternStyle}
        />

        <div className="relative z-10 flex h-full flex-col justify-between p-6">
          <div className="flex justify-end">
            <div className={iconCircle}>
              <AnimatePresence mode="wait" initial={false}>
                {expanded ? (
                  <motion.div key="down" {...iconRotateDown}>
                    <ArrowDown className="size-5 text-meristem-grey-400" />
                  </motion.div>
                ) : (
                  <motion.div key="upright" {...iconRotateUpRight}>
                    <ArrowUpRight className="size-5 text-meristem-grey-400" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div>
            {subtitle && (
              <p className="text-sm font-light text-meristem-grey-500">
                {subtitle}
              </p>
            )}
            <h3 className="text-xl font-medium tracking-tight text-[#12823B] sm:text-2xl">
              {title}
            </h3>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            className="flex items-center gap-2.5"
            {...optionsReveal}
          >
            {options.map((option) => (
              <Link
                key={option.label}
                href={option.href}
                onClick={
                  onOptionClick
                    ? (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onOptionClick(option);
                      }
                    : undefined
                }
                // bg-neutral-800/30
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border-neutral-800/30  px-6 py-3 text-sm font-light text-white backdrop-blur-[4px] transition-colors hover:bg-neutral-800/40 bg-dark-750"
              >
                {option.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
