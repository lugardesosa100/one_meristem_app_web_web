"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useSubsidiary } from "@/components/providers/subsidiary-provider";
import { LogOut, Moon, Sun } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { motion } from "motion/react";
import {
  navItemVariant,
  staggerChildren,
  themeToggleIndicator,
} from "./animation-variants";
import { useLogout } from "@/hooks/use-auth";
import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

export function DashboardSidebar() {
  const { subsidiary } = useSubsidiary();
  const pathname = usePathname();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const logout = useLogout();
  const { isMobile, setOpenMobile } = useSidebar();

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isActive = (href: string) => {
    if (href === `/${subsidiary.id}`) {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  const currentTheme = mounted ? resolvedTheme || theme : "light";

  const handleNavClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar className="border-r border-meristem-grey-150 dark:border-[#484848]">
      <SidebarHeader className="p-6">
        <Link
          href={`/${subsidiary.id}`}
          className="flex items-center"
          onClick={handleNavClick}
        >
          <Image
            src="/images/meristem-logo-light.svg"
            alt={subsidiary.name}
            width={150}
            height={50}
            className="hidden dark:block"
            priority
          />
          <Image
            src="/images/meristem-logo-dark.svg"
            alt={subsidiary.name}
            width={150}
            height={50}
            className="dark:hidden"
            priority
          />
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-4">
        <SidebarGroup>
          <SidebarGroupContent>
            <motion.div
              variants={staggerChildren}
              initial="initial"
              animate="animate"
            >
              <SidebarMenu className="space-y-1">
                {subsidiary.navigationItems.map((item, index) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);

                  return (
                    <motion.div
                      key={item.id}
                      variants={navItemVariant}
                      custom={index}
                    >
                      <SidebarMenuItem>
                        <SidebarMenuButton
                          asChild
                          isActive={active}
                          className={`h-12 rounded-lg transition-all duration-200 hover:bg-[var(--subsidiary-accent)] hover:text-[var(--subsidiary-primary)] dark:hover:bg-[var(--subsidiary-accent-dark)]/20 dark:hover:text-[var(--subsidiary-primary)] ${
                            active
                              ? "bg-[var(--subsidiary-accent)] text-[var(--subsidiary-primary)] dark:bg-[var(--subsidiary-accent-dark)]/20 dark:text-[var(--subsidiary-primary)]"
                              : "text-meristem-grey-500 dark:text-meristem-grey-300"
                          }`}
                        >
                          <Link href={item.href} onClick={handleNavClick}>
                            <Icon
                              className={`size-5 ${
                                active ? "text-[var(--subsidiary-primary)]" : ""
                              }`}
                            />
                            <span className="font-medium">{item.label}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    </motion.div>
                  );
                })}
              </SidebarMenu>
            </motion.div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 space-y-4">
        <button
          onClick={logout}
          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-3 text-error hover:bg-error/10 transition-colors"
        >
          <LogOut className="size-5" />
          <span className="font-medium">Sign Out</span>
        </button>

        <div className="relative flex items-center overflow-hidden rounded-lg bg-meristem-grey-150 p-1 dark:bg-meristem-grey-800">
          <motion.div
            className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-md shadow-md"
            style={{ backgroundColor: subsidiary.colors.primary }}
            variants={themeToggleIndicator}
            initial={false}
            animate={currentTheme === "dark" ? "dark" : "light"}
          />

          <button
            onClick={() => setTheme("light")}
            className={`relative z-10 flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${
              mounted && currentTheme === "light"
                ? "text-white"
                : "text-meristem-grey-500 dark:text-meristem-grey-400"
            }`}
          >
            <Sun className="size-4" />
            Light
          </button>
          <button
            onClick={() => setTheme("dark")}
            className={`relative z-10 flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${
              mounted && currentTheme === "dark"
                ? "text-white"
                : "text-meristem-grey-500 dark:text-meristem-grey-400"
            }`}
          >
            <Moon className="size-4" />
            Dark
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
