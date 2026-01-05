"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

export interface LearnCardData {
  id: string;
  title: string;
  description: string;
  category: string;
  readTime: string;
  progress: number;
  image: string;
  isLiked?: boolean;
}

interface LearnCardProps {
  data: LearnCardData;
  index?: number;
}

export function LearnCard({ data, index = 0 }: LearnCardProps) {
  const [isLiked, setIsLiked] = useState(data.isLiked ?? false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="group flex w-full max-w-[268px] shrink-0 flex-col overflow-hidden rounded-xl border border-meristem-grey-150 bg-white shadow-[0px_4px_12px_0px_rgba(0,0,0,0.04)] transition-shadow hover:shadow-[0px_8px_24px_0px_rgba(0,0,0,0.08)] dark:border-dark-500 dark:bg-dark-700"
      style={{ height: 286 }}
    >
      <div className="relative h-[140px] w-full overflow-hidden">
        <Image
          src={data.image}
          alt={data.title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <button
          onClick={() => setIsLiked(!isLiked)}
          className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full backdrop-blur-sm transition-all hover:opacity-90"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--subsidiary-primary) 70%, transparent)",
          }}
        >
          <Heart
            className={cn(
              "size-4 transition-colors",
              isLiked
                ? "fill-white text-white"
                : "text-white/80 hover:text-white"
            )}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-3">
          <span
            className="rounded-full px-3 py-1 text-[10px] font-medium"
            style={{
              backgroundColor: "var(--subsidiary-accent)",
              color: "var(--subsidiary-primary)",
            }}
          >
            {data.category}
          </span>
          <span className="text-[11px] text-meristem-grey-300 dark:text-dark-200">
            {data.readTime}
          </span>
        </div>

        <div className="mt-3">
          <Progress
            value={data.progress}
            className="h-1.5 bg-meristem-grey-150 dark:bg-dark-500"
            style={
              {
                "--progress-indicator-color": "var(--subsidiary-primary)",
              } as React.CSSProperties
            }
          />
        </div>

        <h3 className="mt-3 line-clamp-2 text-sm font-medium leading-tight text-meristem-grey-700 dark:text-dark-100">
          {data.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-meristem-grey-400 dark:text-dark-200">
          {data.description}
        </p>
      </div>
    </motion.div>
  );
}
