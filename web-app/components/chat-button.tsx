"use client";

import {
  getSubsidiaryFromPath,
  SUBSIDIARY_CONFIGS,
} from "@/lib/config/subsidiaries";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

const DEFAULT_COLOR = "#338363";

export function ChatButton() {
  const pathname = usePathname();

  const backgroundColor = useMemo(() => {
    const subsidiaryId = getSubsidiaryFromPath(pathname);
    if (subsidiaryId) {
      return SUBSIDIARY_CONFIGS[subsidiaryId].colors.generalColor?.green[800] || SUBSIDIARY_CONFIGS[subsidiaryId].colors.primary;
    }
    return DEFAULT_COLOR;
  }, [pathname]);

  return (
    <button
      style={{ backgroundColor }}
      className="fixed bottom-20 right-10 z-[60] flex size-14 items-center justify-center rounded-full shadow-lg transition-all hover:scale-105 hover:opacity-90 hover:shadow-xl"
      aria-label="Open chat"
    >
      <Image src="/svgs/message-icon.svg" alt="" width={24} height={24} />
    </button>
  );
}
