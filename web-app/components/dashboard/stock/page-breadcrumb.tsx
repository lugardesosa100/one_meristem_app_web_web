"use client";

import Link from "next/link";
import { Home, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageBreadcrumbProps {
  items: BreadcrumbItem[];
  homeHref?: string;
  className?: string;
}

export function PageBreadcrumb({ items, homeHref = "/msbl", className }: PageBreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("flex items-center gap-1.5 sm:gap-2", className)}
    >
      <Link
        href={homeHref}
        className="flex items-center text-meristem-grey-300 transition-colors hover:text-[var(--subsidiary-primary)] dark:text-meristem-purple-50 dark:hover:text-[var(--subsidiary-primary)]"
      >
        <Home className="size-4 sm:size-5" />
      </Link>

      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-1.5 sm:gap-2">
          <ChevronRight className="size-3.5 text-meristem-grey-300 sm:size-4 dark:text-meristem-purple-50" />
          {item.href ? (
            <Link
              href={item.href}
              className="text-xs font-normal text-meristem-grey-300 transition-colors hover:text-[var(--subsidiary-general-green-400)] sm:text-sm dark:text-meristem-purple-50 dark:hover:text-[var(--subsidiary-primary)]"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-xs font-normal text-[var(--subsidiary-general-green-400)] sm:text-sm">
              {item.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  );
}
