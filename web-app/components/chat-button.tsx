"use client";

import {
  getSubsidiaryFromPath,
  SUBSIDIARY_CONFIGS,
} from "@/lib/config/subsidiaries";
import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

const DEFAULT_COLOR = "#28b67a";

export function ChatButton() {
  const pathname = usePathname();

  const backgroundColor = useMemo(() => {
    const subsidiaryId = getSubsidiaryFromPath(pathname);
    if (subsidiaryId) {
      return SUBSIDIARY_CONFIGS[subsidiaryId].colors.primary;
    }
    return DEFAULT_COLOR;
  }, [pathname]);

  return (
    <button
      style={{ backgroundColor }}
      className="fixed bottom-20 right-10 z-50 flex size-14 items-center justify-center rounded-full shadow-lg transition-all hover:scale-105 hover:opacity-90 hover:shadow-xl"
      aria-label="Open chat"
    >
      <MessageCircle className="size-6 text-white" />
    </button>
  );
}
