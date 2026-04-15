"use client";

import { useRef, useState, useEffect, useCallback, Children } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface BannersLayoutProps {
  children: React.ReactNode;
  className?: string;
}

export function BannersLayout({ children, className }: BannersLayoutProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const childCount = Children.toArray(children).length;

  const updateScrollState = useCallback(() => {
    const container = scrollRef.current;
    if (!container) return;
    setCanScrollLeft(container.scrollLeft > 1);
    setCanScrollRight(
      container.scrollLeft + container.clientWidth < container.scrollWidth - 1,
    );
  }, []);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    updateScrollState();

    const resizeObserver = new ResizeObserver(updateScrollState);
    resizeObserver.observe(container);

    container.addEventListener("scroll", updateScrollState, { passive: true });
    return () => {
      resizeObserver.disconnect();
      container.removeEventListener("scroll", updateScrollState);
    };
  }, [updateScrollState, children]);

  const scroll = (direction: "left" | "right") => {
    const container = scrollRef.current;
    if (!container) return;
    const child = container.children[0] as HTMLElement | undefined;
    if (!child) return;
    const scrollAmount = child.clientWidth + 16; // child width + gap
    container.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <div className={cn("relative", className)}>
      <div
        ref={scrollRef}
        className={cn(
          childCount === 1
            ? "[&>*]:!min-w-0 [&>*]:w-full"
            : "flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth",
        )}
      >
        {children}
      </div>

      {/* Navigation arrows */}
      {childCount > 1 && canScrollLeft && (
        <button
          type="button"
          onClick={() => scroll("left")}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-10 flex size-8 items-center justify-center rounded-full bg-white/90 shadow-md backdrop-blur-sm transition-opacity hover:bg-white dark:bg-dark-600/90 dark:hover:bg-dark-500"
        >
          <ChevronLeft className="size-4 text-meristem-grey-900 dark:text-white" />
        </button>
      )}
      {childCount > 1 && canScrollRight && (
        <button
          type="button"
          onClick={() => scroll("right")}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 flex size-8 items-center justify-center rounded-full bg-white/90 shadow-md backdrop-blur-sm transition-opacity hover:bg-white dark:bg-dark-600/90 dark:hover:bg-dark-500"
        >
          <ChevronRight className="size-4 text-meristem-grey-900 dark:text-white" />
        </button>
      )}
    </div>
  );
}

export function BannerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "min-w-[85vw] flex-shrink-0 sm:min-w-[70vw] lg:min-w-[calc(100%-120px)]",
        className,
      )}
    >
      {children}
    </div>
  );
}
