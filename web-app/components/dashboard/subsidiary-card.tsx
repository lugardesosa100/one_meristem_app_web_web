"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { type ReactNode } from "react";

interface SubsidiaryCardProps {
  title: string;
  description: string;
  href: string;
  icon: ReactNode;
  bgColor: string;
}

export function SubsidiaryCard({
  title,
  description,
  href,
  icon,
  bgColor,
}: SubsidiaryCardProps) {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-neutral-350 bg-white dark:border-meristem-grey-700 dark:bg-dark-700">
      <div
        className="flex flex-col items-center justify-center gap-3 px-6 py-8"
        style={{ backgroundColor: bgColor }}
      >
        <div className="flex size-14 items-center justify-center rounded-full bg-white">
          {icon}
        </div>
        <h3 className="text-base font-normal text-white">{title}</h3>
      </div>

      <div className="flex flex-1 flex-col justify-between px-4 pb-4 pt-3">
        <p className="mb-2 line-clamp-2 text-sm font-light leading-relaxed text-meristem-grey-400 dark:text-meristem-grey-300">
          {description}
        </p>

        <Link
          href={href}
          className="flex items-center justify-between border-meristem-grey-650 pt-3 text-sm font-normal text-meristem-grey-650 transition-colors hover:text-meristem-grey-700 dark:border-meristem-grey-700 dark:text-meristem-grey-300 dark:hover:text-white"
        >
          Learn More
          <ChevronRight className="size-4 text-meristem-grey-650" />
        </Link>
      </div>
    </div>
  );
}
