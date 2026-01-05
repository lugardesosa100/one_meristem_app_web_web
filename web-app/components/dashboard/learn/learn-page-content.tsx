"use client";

import { useRef, useState, useEffect } from "react";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { LearnCard, type LearnCardData } from "./learn-card";
import {
  contentFadeIn,
  staggerChildren,
} from "@/components/dashboard/animation-variants";

const mockLearnData: LearnCardData[] = [
  {
    id: "1",
    title: "Why Every Investment Comes with Trade-Offs",
    description:
      "Understand how different investments balance safety and potential gains, and how your risk appetite shapes your...",
    category: "Investment Education",
    readTime: "6 mins read",
    progress: 45,
    image: "/images/learn-image.jpg",
  },
  {
    id: "2",
    title: "Why Every Investment Comes with Trade-Offs",
    description:
      "Understand how different investments balance safety and potential gains, and how your risk appetite shapes your...",
    category: "Investment Education",
    readTime: "6 mins read",
    progress: 60,
    image: "/images/learn-image.jpg",
  },
  {
    id: "3",
    title: "Why Every Investment Comes with Trade-Offs",
    description:
      "Understand how different investments balance safety and potential gains, and how your risk appetite shapes your...",
    category: "Investment Education",
    readTime: "6 mins read",
    progress: 100,
    image: "/images/learn-image.jpg",
  },
  {
    id: "4",
    title: "Understanding Market Volatility and Risk",
    description:
      "Learn how market fluctuations affect your investments and strategies to navigate uncertain times...",
    category: "Investment Education",
    readTime: "8 mins read",
    progress: 20,
    image: "/images/learn-image.jpg",
  },
  {
    id: "5",
    title: "Building a Diversified Portfolio and Risk Management",
    description:
      "Discover the importance of diversification and how to spread risk across different asset classes...",
    category: "Investment Education",
    readTime: "10 mins read",
    progress: 0,
    image: "/images/learn-image.jpg",
  },
];

export function LearnPageContent() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScrollPosition = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } =
        scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
    }
  };

  useEffect(() => {
    checkScrollPosition();
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener("scroll", checkScrollPosition);
      return () => container.removeEventListener("scroll", checkScrollPosition);
    }
  }, []);

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const cardWidth = 268 + 16;
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -cardWidth : cardWidth,
        behavior: "smooth",
      });
    }
  };

  return (
    <motion.div
      className="w-full space-y-6"
      initial="initial"
      animate="animate"
      variants={staggerChildren}
    >
      <motion.h1
        variants={contentFadeIn}
        className="text-xl font-medium text-meristem-grey-500 sm:text-2xl dark:text-dark-100"
      >
        Learn
      </motion.h1>

      <motion.section variants={contentFadeIn} className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-medium text-meristem-grey-500 sm:text-lg dark:text-dark-200">
            Continue Watching
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              className={cn(
                "flex size-8 items-center justify-center rounded-full border transition-colors sm:size-9",
                canScrollLeft
                  ? "border-meristem-grey-200 text-meristem-grey-500 hover:bg-meristem-grey-75 dark:border-dark-400 dark:text-dark-100 dark:hover:bg-dark-500"
                  : "border-meristem-grey-150 text-meristem-grey-200 cursor-not-allowed dark:border-dark-500 dark:text-dark-400"
              )}
            >
              <ChevronLeft className="size-4 sm:size-5" />
            </button>
            <button
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              className={cn(
                "flex size-8 items-center justify-center rounded-full border transition-colors sm:size-9",
                canScrollRight
                  ? "border-meristem-grey-200 text-meristem-grey-500 hover:bg-meristem-grey-75 dark:border-dark-400 dark:text-dark-100 dark:hover:bg-dark-500"
                  : "border-meristem-grey-150 text-meristem-grey-200 cursor-not-allowed dark:border-dark-500 dark:text-dark-400"
              )}
            >
              <ChevronRight className="size-4 sm:size-5" />
            </button>
          </div>
        </div>

        <div
          ref={scrollContainerRef}
          className="scrollbar-hide -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:-mx-0 sm:px-0"
        >
          {mockLearnData.map((item, index) => (
            <LearnCard key={item.id} data={item} index={index} />
          ))}
        </div>
      </motion.section>
    </motion.div>
  );
}
