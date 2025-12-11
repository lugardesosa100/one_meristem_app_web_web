"use client";

import { cn } from "@/lib/utils";
import { Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ActionButtonsProps {
  onBuy?: () => void;
  onSell?: () => void;
  className?: string;
}

export function ActionButtons({
  onBuy,
  onSell,
  className,
}: ActionButtonsProps) {
  return (
    <div className={cn("flex gap-3", className)}>
      <Button
        onClick={onBuy}
        className="flex-1 h-12 text-xs rounded-lg bg-[var(--subsidiary-primary)] text-white hover:bg-[var(--subsidiary-primary-dark)]"
      >
        <Plus className="size-5" />
        Buy
      </Button>
      <Button
        onClick={onSell}
        variant="outline"
        className="flex-1 h-12 text-xs rounded-lg border-error text-error hover:bg-error/10 hover:text-error"
      >
        <Minus className="size-5" />
        Sell
      </Button>
    </div>
  );
}
