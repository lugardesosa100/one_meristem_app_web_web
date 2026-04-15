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
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  navItemVariant,
  staggerChildren,
} from "./animation-variants";
import { SidebarChatButton } from "./sidebar-chat-button";

export function DashboardSidebar() {
  const { subsidiary } = useSubsidiary();
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  const isActive = (href: string) => {
    if (href === `/${subsidiary.id}`) {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  const handleNavClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar className="border-r border-meristem-grey-150 dark:border-dark-300">
      <SidebarHeader className="p-6">
        <Link
          href={`/${subsidiary.id}`}
          className="flex items-center"
          onClick={handleNavClick}
        >
          <Image
            src="/svgs/one-meristem-logo.svg"
            alt={subsidiary.name}
            width={150}
            height={50}
            className="hidden dark:block"
            priority
          />
          <Image
            src="/svgs/one-meristem-logo.svg"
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
                  const InactiveIcon = item.inactiveIcon;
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
                            {!active && InactiveIcon ? (
                              <InactiveIcon className="size-5" />
                            ) : (
                              <Icon
                                className={`size-5 ${
                                  active ? "text-[var(--subsidiary-general-grey-600)]" : ""
                                }`}
                              />
                            )}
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

      <SidebarFooter className="p-4">
        <SidebarChatButton />
      </SidebarFooter>
    </Sidebar>
  );
}
