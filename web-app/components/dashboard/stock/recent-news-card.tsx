"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { NewsItem } from "./types";
import { ExternalLink } from "lucide-react";

interface RecentNewsCardProps {
  news: NewsItem[];
  onSeeMore?: () => void;
  className?: string;
}

function NewsItemCard({ item, isLast }: { item: NewsItem; isLast: boolean }) {
  return (
    <div
      className={cn(
        "flex gap-3 py-3",
        !isLast &&
          "border-b border-meristem-grey-150 dark:border-dark-800"
      )}
    >
      <div className="min-w-0 flex-1">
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
      {item.image ? (
        <div className="relative size-16 shrink-0 overflow-hidden rounded-lg">
          <Image
            src={item.image}
            alt={item.title}
            fill
            className="object-cover"
          />
        </div>
      ) : (
        <div className="size-16 shrink-0 rounded-lg bg-linear-to-br from-meristem-grey-200 to-meristem-grey-300 dark:from-meristem-grey-700 dark:to-meristem-grey-800" />
      )}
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
        "rounded-2xl bg-msbl-green-50 p-5 dark:bg-dark-550",
        className
      )}
      style={{ boxShadow: "1px -1px 9.7px 2px #9393930D" }}
    >
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-meristem-grey-800 dark:text-white">
          Recent News
        </h3>
        <button
          onClick={onSeeMore}
          className="text-sm font-medium text-meristem-grey-500 transition-colors hover:text-(--subsidiary-primary) dark:text-meristem-grey-400"
        >
          See more
        </button>
      </div>

      <div className="mt-3">
        {news.map((item, index) => (
          <NewsItemCard
            key={item.id}
            item={item}
            isLast={index === news.length - 1}
          />
        ))}
      </div>
    </div>
  );
}
