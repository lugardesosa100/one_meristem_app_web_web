"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface OpportunityCardData {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  href?: string;
  onCtaClick?: () => void;
  /** Tailwind classes for the card's background (solid color or gradient). */
  backgroundClassName: string;
  /** Tailwind classes for the title/description text color — defaults to white. */
  textClassName?: string;
}

export function OpportunityCard({
  title,
  description,
  ctaLabel,
  href,
  onCtaClick,
  backgroundClassName,
  textClassName = "text-white",
}: OpportunityCardData) {
  const cta = href ? (
    <Link
      href={href}
      className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-medium text-meristem-grey-900 transition-transform hover:scale-[1.03]"
    >
      {ctaLabel}
    </Link>
  ) : (
    <button
      type="button"
      onClick={onCtaClick}
      className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-medium text-meristem-grey-900 transition-transform hover:scale-[1.03]"
    >
      {ctaLabel}
    </button>
  );

  return (
    <div
      className={cn(
        "relative flex h-full min-h-[152px] flex-col justify-between overflow-hidden rounded-2xl p-5",
        backgroundClassName
      )}
    >
      <div className={cn("max-w-[80%]", textClassName)}>
        <h3 className="text-base font-medium leading-snug">{title}</h3>
        <p className="mt-1 text-xs font-light leading-relaxed opacity-90">{description}</p>
      </div>
      {cta}
    </div>
  );
}

interface OpportunitiesCarouselProps {
  items: OpportunityCardData[];
  className?: string;
}

export function OpportunitiesCarousel({ items, className }: OpportunitiesCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = useCallback(() => {
    const container = scrollRef.current;
    if (!container) return;
    const child = container.children[0] as HTMLElement | undefined;
    if (!child) return;
    const step = child.clientWidth + 16;
    const index = Math.round(container.scrollLeft / step);
    setActiveIndex(Math.min(Math.max(index, 0), items.length - 1));
  }, [items.length]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const scrollToIndex = (index: number) => {
    const container = scrollRef.current;
    const child = container?.children[index] as HTMLElement | undefined;
    if (!container || !child) return;
    container.scrollTo({ left: child.offsetLeft, behavior: "smooth" });
  };

  if (items.length === 0) return null;

  return (
    <div className={className}>
      <div
        ref={scrollRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth scrollbar-hide"
      >
        {items.map((item) => (
          <div key={item.id} className="min-w-[85%] flex-shrink-0 snap-start sm:min-w-[calc(50%-8px)]">
            <OpportunityCard {...item} />
          </div>
        ))}
      </div>

      {items.length > 1 && (
        <div className="mt-3 flex items-center justify-center gap-1.5">
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToIndex(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={cn(
                "h-1.5 rounded-full transition-all",
                index === activeIndex
                  ? "w-4 bg-msbl-green-750 dark:bg-msbl-green"
                  : "w-1.5 bg-meristem-grey-200 dark:bg-dark-400"
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
