"use client";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardHeader } from "./dashboard-header";
import { motion } from "motion/react";
import { contentFadeIn } from "./animation-variants";
import { ReactNode } from "react";
import { useWalletBalance } from "@/hooks/use-wallet";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  // Pre-fetch wallet balance so it's available across all dashboard pages
  useWalletBalance();

  return (
    <SidebarProvider>
      <DashboardSidebar />
      <SidebarInset className="flex flex-col">
        <DashboardHeader />
        <motion.main
          className="relative flex-1 overflow-auto bg-white p-4 dark:bg-dark-800 lg:p-8"
          {...contentFadeIn}
        >
          {children}
        </motion.main>
      </SidebarInset>
    </SidebarProvider>
  );
}
