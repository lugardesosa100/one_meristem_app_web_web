"use client";

import Link from "next/link";
import { Home, ChevronRight } from "lucide-react";

interface TravelBreadcrumbProps {
  homeHref: string;
  trail: string[];
}

export function TravelBreadcrumb({ homeHref, trail }: TravelBreadcrumbProps) {
  return (
    <div className="flex items-center gap-1.5 text-sm text-meristem-grey-400 dark:text-dark-200">
      <Link href={homeHref} className="flex items-center hover:text-meristem-grey-600 dark:hover:text-white">
        <Home className="size-3.5" />
      </Link>
      {trail.map((item) => (
        <span key={item} className="flex items-center gap-1.5">
          <ChevronRight className="size-3.5" />
          {item}
        </span>
      ))}
    </div>
  );
}
