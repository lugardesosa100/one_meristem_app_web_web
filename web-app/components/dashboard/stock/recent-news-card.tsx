"use client";

import { cn } from "@/lib/utils";
import { NewsItem } from "./types";
import { ExternalLink } from "lucide-react";

interface RecentNewsCardProps {
  news: NewsItem[];
  onSeeMore?: () => void;
  className?: string;
}

function NewsItemCard({ item }: { item: NewsItem }) {
  return (
    <div className="flex gap-3 rounded-xl p-3 transition-colors hover:bg-meristem-grey-50 dark:hover:bg-meristem-grey-800">
      <div className="flex-1 min-w-0">
        <h4 className="line-clamp-2 text-sm font-medium text-meristem-grey-800 dark:text-white">
          {item.title}
        </h4>
        <div className="mt-2 flex items-center gap-2 text-xs text-meristem-grey-400 dark:text-meristem-grey-500">
          <span>{item.date}</span>
          <span>•</span>
          <a
            href={item.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-[var(--subsidiary-primary)] hover:underline"
          >
            <ExternalLink className="size-3" />
            {item.source}
          </a>
        </div>
      </div>
      <div className="size-16 flex-shrink-0 rounded-lg bg-gradient-to-br from-meristem-grey-200 to-meristem-grey-300 dark:from-meristem-grey-700 dark:to-meristem-grey-800" />
    </div>
  );
}

export function RecentNewsCard({
  news,
  onSeeMore,
  className,
}: RecentNewsCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-white p-5 shadow-sm dark:bg-meristem-grey-900",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-meristem-grey-800 dark:text-white">
          Recent News
        </h3>
        <button
          onClick={onSeeMore}
          className="text-sm font-medium text-meristem-grey-500 transition-colors hover:text-[var(--subsidiary-primary)] dark:text-meristem-grey-400"
        >
          See more
        </button>
      </div>

      <div className="mt-3 space-y-1">
        {news.map((item) => (
          <NewsItemCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
