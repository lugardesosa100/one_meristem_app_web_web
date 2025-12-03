"use client";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardHeader } from "./dashboard-header";
import { motion } from "motion/react";
import { contentFadeIn } from "./animation-variants";
import { MessageCircle } from "lucide-react";
import { ReactNode } from "react";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <SidebarProvider>
      <DashboardSidebar />
      <SidebarInset className="flex flex-col">
        <DashboardHeader />
        <motion.main
          className="relative flex-1 overflow-auto bg-meristem-grey-50 p-4 dark:bg-[#121212] lg:p-8"
          {...contentFadeIn}
        >
          {children}
        </motion.main>

        <button
          className="fixed bottom-20 right-10 z-50 flex size-14 items-center justify-center rounded-full bg-meristem-green shadow-lg transition-all hover:scale-105 hover:shadow-xl dark:bg-[#009E5D]"
          aria-label="Open chat"
        >
          <MessageCircle className="size-6 text-white" />
        </button>
      </SidebarInset>
    </SidebarProvider>
  );
}
