"use client";

import { useState } from "react";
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
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useSubsidiary } from "@/components/providers/subsidiary-provider";
import { useSubsidiarySwitcher } from "@/hooks/use-subsidiary-switcher";
import { SUBSIDIARY_PICKER_ITEMS, type SubsidiaryPickerItem } from "@/lib/config/subsidiary-picker";
import { SecurityPinModal } from "./security-pin-modal";
import { SubsidiaryInfoModal } from "./subsidiary-info-modal";
import { LifestyleSolutionsDialog } from "./lifestyle/lifestyle-solutions-dialog";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  navItemVariant,
  staggerChildren,
} from "./animation-variants";
import { SidebarChatButton } from "./sidebar-chat-button";

export function DashboardSidebar() {
  const { subsidiary } = useSubsidiary();
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const [subsidiaryPickerOpen, setSubsidiaryPickerOpen] = useState(false);
  const [lifestyleDialogOpen, setLifestyleDialogOpen] = useState(false);
  const {
    pinModalOpen,
    setPinModalOpen,
    infoModalOpen,
    setInfoModalOpen,
    targetHref,
    requestSwitch,
    handlePinSuccess,
  } = useSubsidiarySwitcher();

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

  const handlePickerNavigate = (pickerItem: SubsidiaryPickerItem) => {
    // Lifestyle Solutions isn't a subsidiary product that requires PIN-gated
    // switching/onboarding — it's a standalone feature available under every
    // subsidiary, opened as a popup rather than switched into like a product.
    if (pickerItem.id === "lifestyle") {
      setLifestyleDialogOpen(true);
      if (isMobile) setOpenMobile(false);
      return;
    }
    if (pickerItem.href === "#") return;
    requestSwitch(pickerItem.href);
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const visibleNavItems = subsidiary.navigationItems.filter(
    (item) => item.id !== "subsidiaries"
  );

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
                {visibleNavItems.map((item, index) => {
                  const Icon = item.icon;
                  const InactiveIcon = item.inactiveIcon;
                  const isHome = item.id === "home";
                  const linkHref = isHome ? `/${subsidiary.id}/subsidiaries` : item.href;
                  const active = isActive(linkHref);

                  return (
                    <motion.div
                      key={item.id}
                      variants={navItemVariant}
                      custom={index}
                    >
                      <SidebarMenuItem>
                        <div className="flex items-center gap-1">
                          <SidebarMenuButton
                            asChild
                            isActive={active}
                            className={`h-12 min-w-0 flex-1 rounded-lg transition-all duration-200 hover:bg-[var(--subsidiary-accent)] hover:text-[var(--subsidiary-primary)] dark:hover:bg-[var(--subsidiary-accent-dark)]/20 dark:hover:text-[var(--subsidiary-primary)] ${
                              active
                                ? "bg-[var(--subsidiary-accent)] text-[var(--subsidiary-primary)] dark:bg-[var(--subsidiary-accent-dark)]/20 dark:text-[var(--subsidiary-primary)]"
                                : "text-meristem-grey-500 dark:text-meristem-grey-300"
                            }`}
                          >
                            <Link href={linkHref} onClick={handleNavClick}>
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

                          {isHome && (
                            <button
                              type="button"
                              onClick={() => setSubsidiaryPickerOpen((prev) => !prev)}
                              aria-label={
                                subsidiaryPickerOpen ? "Collapse subsidiaries" : "Expand subsidiaries"
                              }
                              className="flex size-8 shrink-0 items-center justify-center rounded-full text-meristem-grey-500 transition-colors hover:bg-meristem-grey-100 dark:text-meristem-grey-300 dark:hover:bg-dark-500"
                            >
                              <ChevronDown
                                className={cn(
                                  "size-4 transition-transform duration-200",
                                  subsidiaryPickerOpen && "rotate-180"
                                )}
                              />
                            </button>
                          )}
                        </div>

                        {isHome && subsidiaryPickerOpen && (
                          <SidebarMenuSub className="gap-2.5">
                            {SUBSIDIARY_PICKER_ITEMS.map((pickerItem) => {
                              const PickerIcon = pickerItem.icon;
                              const isCurrent = pickerItem.id === subsidiary.id;
                              const isDisabled = pickerItem.href === "#" && pickerItem.id !== "lifestyle";

                              return (
                                <SidebarMenuSubItem key={pickerItem.id}>
                                  <SidebarMenuSubButton
                                    asChild
                                    isActive={isCurrent}
                                    className={cn(
                                      isDisabled && "pointer-events-none opacity-50"
                                    )}
                                  >
                                    <button
                                      type="button"
                                      disabled={isDisabled}
                                      onClick={() => handlePickerNavigate(pickerItem)}
                                      className="w-full"
                                    >
                                      <PickerIcon size={16} color={pickerItem.iconColor} />
                                      <span>{pickerItem.title}</span>
                                    </button>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              );
                            })}
                          </SidebarMenuSub>
                        )}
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

      <SecurityPinModal
        open={pinModalOpen}
        onOpenChange={setPinModalOpen}
        onSuccess={handlePinSuccess}
      />

      <SubsidiaryInfoModal
        open={infoModalOpen}
        onOpenChange={setInfoModalOpen}
        subsidiaryHref={targetHref}
        destinationHref={targetHref}
      />

      <LifestyleSolutionsDialog open={lifestyleDialogOpen} onOpenChange={setLifestyleDialogOpen} />
    </Sidebar>
  );
}
