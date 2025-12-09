"use client";

import { useRef, useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { PortfolioStock } from "./types";
import { StockCard } from "./stock-card";
import { ChevronRight } from "lucide-react";

interface PortfolioStocksScrollProps {
  stocks: PortfolioStock[];
  className?: string;
}

export function PortfolioStocksScroll({
  stocks,
  className,
}: PortfolioStocksScrollProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScrollability = () => {
    const container = scrollContainerRef.current;
    if (container) {
      setCanScrollRight(
        container.scrollWidth >
          container.clientWidth + container.scrollLeft + 10
      );
    }
  };

  useEffect(() => {
    checkScrollability();
    window.addEventListener("resize", checkScrollability);
    return () => window.removeEventListener("resize", checkScrollability);
  }, [stocks]);

  const scrollRight = () => {
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollBy({ left: 200, behavior: "smooth" });
    }
  };

  const handleScroll = () => {
    checkScrollability();
  };

  return (
    <div className={cn("relative", className)}>
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide"
      >
        {stocks.map((stock) => (
          <StockCard key={stock.symbol} stock={stock} />
        ))}
      </div>

      {canScrollRight && (
        <button
          onClick={scrollRight}
          className="absolute right-0 top-1/2 -translate-y-1/2 flex size-10 items-center justify-center rounded-md bg-[var(--subsidiary-primary)] text-white shadow-lg transition-all hover:scale-105"
          aria-label="Scroll right"
        >
          <ChevronRight className="size-5" color="#292F36" />
        </button>
      )}
    </div>
  );
}
