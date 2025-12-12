"use client";

import { cn } from "@/lib/utils";
import { Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface ActionButtonsProps {
  onBuy?: () => void;
  onSell?: () => void;
  buyHref?: string;
  sellHref?: string;
  className?: string;
}

export function ActionButtons({
  onBuy,
  onSell,
  buyHref = "/msbl/buy-stocks",
  sellHref = "/msbl/sell-stocks",
  className,
}: ActionButtonsProps) {
  return (
    <div className={cn("flex gap-3", className)}>
      <Button
        asChild
        onClick={onBuy}
        className="flex-1 h-12 text-xs rounded-lg bg-[var(--subsidiary-primary)] text-white hover:bg-[var(--subsidiary-primary-dark)]"
      >
        <Link href={buyHref}>
          <Plus className="size-5" />
          Buy
        </Link>
      </Button>
      <Button
        asChild
        onClick={onSell}
        variant="outline"
        className="flex-1 h-12 text-xs rounded-lg border-error text-error hover:bg-error/10 hover:text-error"
      >
        <Link href={sellHref}>
          <Minus className="size-5" />
          Sell
        </Link>
      </Button>
    </div>
  );
}
