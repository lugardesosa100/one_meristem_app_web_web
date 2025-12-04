"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useSubsidiary } from "@/components/providers/subsidiary-provider";
import { LogOut, Moon, Sun, ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "motion/react";
import { useLogout } from "@/hooks/use-auth";
import { useSyncExternalStore } from "react";
import { themeToggleIndicator } from "./animation-variants";

const emptySubscribe = () => () => {};

interface MobileNavProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MobileNav({ open, onOpenChange }: MobileNavProps) {
  const { subsidiary } = useSubsidiary();
  const pathname = usePathname();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const logout = useLogout();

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

  const handleNavClick = () => {
    onOpenChange(false);
  };

  const currentTheme = mounted ? resolvedTheme || theme : "light";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-full max-w-sm p-0 sm:max-w-md">
        <SheetHeader className="border-b border-meristem-grey-200 bg-meristem-grey-100 p-4 dark:border-meristem-grey-800 dark:bg-meristem-grey-900">
          <SheetTitle className="text-left text-sm font-normal text-meristem-grey-500 dark:text-meristem-grey-400">
            Hamburger Menu
          </SheetTitle>
        </SheetHeader>

        <div className="flex h-full flex-col">
          <div className="flex-1 overflow-y-auto">
            <nav className="divide-y divide-meristem-grey-200 dark:divide-meristem-grey-800">
              <AnimatePresence>
                {subsidiary.navigationItems.map((item, index) => {
                  const active = isActive(item.href);

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link
                        href={item.href}
                        onClick={handleNavClick}
                        className={`flex items-center justify-between px-6 py-5 transition-colors hover:bg-[var(--subsidiary-accent)] dark:hover:bg-[var(--subsidiary-accent-dark)]/20 ${
                          active
                            ? "bg-[var(--subsidiary-accent)] dark:bg-[var(--subsidiary-accent-dark)]/20"
                            : ""
                        }`}
                      >
                        <span
                          className={`text-lg ${
                            active
                              ? "font-medium text-[var(--subsidiary-primary)]"
                              : "text-meristem-grey-500 dark:text-meristem-grey-300"
                          }`}
                        >
                          {item.label}
                        </span>
                        <ChevronRight
                          className={`size-5 ${
                            active
                              ? "text-[var(--subsidiary-primary)]"
                              : "text-meristem-grey-400 dark:text-meristem-grey-500"
                          }`}
                        />
                      </Link>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </nav>
          </div>

          <div className="border-t border-meristem-grey-200 p-4 dark:border-meristem-grey-800">
            <button
              onClick={() => {
                logout();
                onOpenChange(false);
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-error hover:bg-error/10 transition-colors"
            >
              <LogOut className="size-5" />
              <span className="font-medium">Sign Out</span>
            </button>

            <div className="relative mt-4 flex items-center rounded-md bg-meristem-grey-150 p-1 dark:bg-meristem-grey-800">
              <motion.div
                className="absolute inset-y-1 left-1 w-[calc(50%-2px)] rounded-[5px] bg-[var(--subsidiary-primary)] shadow-md"
                variants={themeToggleIndicator}
                initial={false}
                animate={currentTheme === "dark" ? "dark" : "light"}
              />

              <button
                onClick={() => setTheme("light")}
                className={`relative z-10 flex flex-1 items-center justify-center gap-2 rounded-[5px] px-4 py-2 text-sm font-medium transition-colors ${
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
                className={`relative z-10 flex flex-1 items-center justify-center gap-2 rounded-[5px] px-4 py-2 text-sm font-medium transition-colors ${
                  mounted && currentTheme === "dark"
                    ? "text-white"
                    : "text-meristem-grey-500 dark:text-meristem-grey-400"
                }`}
              >
                <Moon className="size-4" />
                Dark
              </button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
