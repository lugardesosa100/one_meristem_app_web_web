"use client";

import { useSubsidiary } from "@/components/providers/subsidiary-provider";
import Image from "next/image";

export function SidebarChatButton() {
  const { subsidiary } = useSubsidiary();
  const backgroundColor =
    subsidiary.colors.generalColor?.green[800] || subsidiary.colors.primary;

  return (
    <button
      style={{ backgroundColor }}
      className="flex w-full items-center gap-2 rounded-full px-4 py-3 text-sm font-medium text-white shadow-sm transition-all hover:opacity-90"
      aria-label="Chat with Support"
    >
      <Image src="/svgs/message-icon.svg" alt="" width={20} height={20} />
      <span>Chat with Support</span>
    </button>
  );
}
