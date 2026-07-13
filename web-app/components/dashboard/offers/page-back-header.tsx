"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface PageBackHeaderProps {
  title: string;
  fallbackHref?: string;
}

export function PageBackHeader({ title, fallbackHref = "/msbl" }: PageBackHeaderProps) {
  const router = useRouter();

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          if (window.history.length > 1) router.back();
          else router.push(fallbackHref);
        }}
        className="flex size-9 items-center justify-center rounded-full bg-meristem-grey-75 text-meristem-grey-700 transition-colors hover:bg-meristem-grey-100 dark:bg-dark-600 dark:text-white dark:hover:bg-dark-500"
      >
        <ArrowLeft className="size-4" />
      </button>
      <h1 className="mt-4 text-lg font-semibold text-meristem-grey-700 dark:text-white">{title}</h1>
    </div>
  );
}
