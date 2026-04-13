"use client";

import { useRef, useState, useEffect, Children } from "react";
import { cn } from "@/lib/utils";

interface BannersLayoutProps {
  children: React.ReactNode;
  className?: string;
}

export function BannersLayout({ children, className }: BannersLayoutProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const childCount = Children.toArray(children).length;

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    setTotalItems(container.children.length);
  }, [children]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const handleScroll = () => {
      const scrollLeft = container.scrollLeft;
      const childWidth = container.children[0]?.clientWidth ?? 1;
      const gap = 16; // gap-4 = 16px
      setActiveIndex(Math.round(scrollLeft / (childWidth + gap)));
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className={className}>
      <div
        ref={scrollRef}
        className={cn(
          childCount === 1
            ? "[&>*]:!min-w-0 [&>*]:w-full"
            : "flex gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory",
        )}
      >
        {children}
      </div>

      {/* Dot indicators */}
      {totalItems > 1 && (
        <div className="mt-3 flex items-center justify-center gap-1.5">
          {Array.from({ length: totalItems }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-1.5 rounded-full transition-all duration-200",
                i === activeIndex
                  ? "w-4 bg-meristem-grey-900 dark:bg-white"
                  : "w-1.5 bg-meristem-grey-200 dark:bg-dark-300",
              )}
            />
          ))}
        </div>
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
        "min-w-[85vw] flex-shrink-0 snap-start sm:min-w-[70vw] lg:min-w-[calc(100%-80px)]",
        className,
      )}
    >
      {children}
    </div>
  );
}
