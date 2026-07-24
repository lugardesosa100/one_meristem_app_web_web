"use client";

import { Bell, Menu, Clock, ChevronDown, LogOut, CircleHelp, ClipboardList, UsersRound, Landmark, Search } from "lucide-react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { motion } from "motion/react";
import { headerSlideDown, marketStatusPulse } from "./animation-variants";
import { useUser } from "@/hooks/use-user";
import { useSubsidiary } from "@/components/providers/subsidiary-provider";
import { useSidebar } from "@/components/ui/sidebar";
import { useSyncExternalStore, useEffect, useMemo, useState } from "react";
import { useMarketStatus } from "@/hooks/use-market-status";
import { NotificationsSheet } from "./notifications-sheet";
import { RiskAssessmentDialog, toInvestorProfile } from "./risk-assessment-dialog";
import { useLogout } from "@/hooks/use-auth";
import { useRiskAppetite } from "@/hooks/use-wealth";
import { useTheme } from "next-themes";
import { BiometricsIcon, LighteningIcon } from "@/components/svgs";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { DependentsEmptyDialog } from "./dependents-empty-dialog";
import { DependentProfileFormDialog } from "./dependent-profile-side-dialog";
import { BanksAndCardsDialog } from "./banks-and-cards-dialog";
import { toast } from "sonner";

function getGreetingForHour(hour: number) {
  if (hour < 12) return { text: "Good Morning", emoji: "🌤️" };
  if (hour < 17) return { text: "Good Afternoon", emoji: "☀️" };
  return { text: "Good Evening", emoji: "🌙" };
}

const emptySubscribe = () => () => {};

function useGreeting() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return { text: "Hello", emoji: "👋" };
  }

  return getGreetingForHour(new Date().getHours());
}

function MeristemLogo() {
  return (
    <div className="relative h-8 w-24 lg:hidden">
      <Image
        src="/svgs/one-meristem-logo.svg"
        alt="Meristem"
        fill
        className="object-contain"
        priority
      />
    </div>
  );
}

function MsblMarketStatus() {
  const isMarketOpen = useMarketStatus();
  return <MarketStatus isMarketOpen={isMarketOpen} />;
}

function MarketStatus({ isMarketOpen }: { isMarketOpen: boolean }) {
  return (
    <div className="hidden items-center gap-2 lg:flex">
      {isMarketOpen ? (
        <>
          <motion.div
            className="flex size-6 items-center justify-center rounded-full bg-msbl-green-50 dark:bg-msbl-green/20"
            {...marketStatusPulse}
          >
            <Clock className="size-3.5 text-msbl-green" />
          </motion.div>
          <span className="text-sm font-medium text-msbl-green">
            Market Open
          </span>
        </>
      ) : (
        <>
          <div className="flex size-6 items-center justify-center rounded-full bg-error-50 dark:bg-error/20">
            <Clock className="size-3.5 text-error" />
          </div>
          <span className="text-sm font-medium text-error">Market Closed</span>
        </>
      )}
    </div>
  );
}

function NotificationButton({
  isMobile,
  onClick,
}: {
  isMobile: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex items-center justify-center ${
        isMobile
          ? "size-10"
          : "size-10 rounded-full bg-meristem-grey-550 dark:bg-meristem-green/20 lg:size-12"
      }`}
      aria-label="Notifications"
    >
      <Bell
        className={
          isMobile
            ? "size-6 text-dark-750 dark:text-dark-100"
            : "size-5 text-dark-750 dark:text-dark-100 lg:size-6"
        }
      />
      <span
        className={`absolute rounded-full bg-error ${
          isMobile
            ? "right-3 top-1.5 size-2"
            : "right-3 top-1 size-2.5 lg:right-3.5 lg:top-2.5"
        }`}
        aria-hidden
      />
    </button>
  );
}

const emptyThemeSubscribe = () => () => {};

function getDependentsPath(pathname: string | null) {
  if (pathname?.startsWith("/msbl")) return "/msbl/dependents";
  if (pathname?.startsWith("/trustees")) return "/trustees/dependents";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl/dependents";
  return "/mwml/dependents";
}

function getProfilePath(pathname: string | null) {
  if (pathname?.startsWith("/msbl")) return "/msbl/profile";
  if (pathname?.startsWith("/trustees")) return "/trustees/profile";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl/profile";
  return "/mwml/profile";
}

function getFaqsPath(pathname: string | null) {
  if (pathname?.startsWith("/msbl")) return "/msbl/faqs";
  if (pathname?.startsWith("/trustees")) return "/trustees/faqs";
  if (pathname?.startsWith("/mrpsl")) return "/mrpsl/faqs";
  return "/mwml/faqs";
}

function UserMenu({
  firstName,
  lastName,
  avatarUrl,
  dependentCount,
  pathname,
  isMobile,
}: {
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  dependentCount?: number;
  pathname: string | null;
  isMobile: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [riskAssessmentOpen, setRiskAssessmentOpen] = useState(false);
  const [dependentsDialogOpen, setDependentsDialogOpen] = useState(false);
  const [createDependentOpen, setCreateDependentOpen] = useState(false);
  const [banksAndCardsOpen, setBanksAndCardsOpen] = useState(false);
  const router = useRouter();
  const logout = useLogout();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { data: riskAppetiteResponse } = useRiskAppetite();
  const fullName = `${firstName} ${lastName}`.trim();

  const existingProfile = useMemo(
    () => (riskAppetiteResponse?.data ? toInvestorProfile(riskAppetiteResponse.data) : null),
    [riskAppetiteResponse],
  );

  const mounted = useSyncExternalStore(
    emptyThemeSubscribe,
    () => true,
    () => false
  );

  const currentTheme = mounted ? resolvedTheme || theme : "light";

  const menuItemClass =
    "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-meristem-grey-600 hover:bg-meristem-grey-100 dark:text-meristem-grey-300 dark:hover:bg-dark-600 transition-colors";

  return (
    <>
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="flex items-center gap-2" aria-label="User menu">
          <div className="relative size-10 overflow-hidden rounded-full lg:size-12">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="User avatar" className="size-full object-cover" />
            ) : (
              <Image
                src="/images/default-avatar.png"
                alt="User avatar"
                fill
                className="object-cover"
              />
            )}
          </div>
          <span className="hidden text-sm font-medium text-meristem-grey-600 dark:text-dark-100 lg:inline">
            {fullName || "User"}
          </span>
          <ChevronDown className="hidden size-4 text-meristem-grey-400 dark:text-meristem-grey-300 lg:block" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={isMobile ? 2 : 4}
        alignOffset={0}
        style={isMobile ? { marginLeft: 36 } : undefined}
        className={isMobile ? "w-48 max-w-[calc(100vw-0.25rem)] p-1" : "w-56 p-1"}
      >
        <div className="px-3 py-2 border-b lg:hidden">
          <p className="text-sm font-medium text-meristem-grey-700 dark:text-dark-100">{fullName || "User"}</p>
        </div>
        <div className="py-1">
          <button
            onClick={() => {
              setOpen(false);
              router.push(getProfilePath(pathname));
            }}
            className={menuItemClass}
          >
            <BiometricsIcon size={16} />
            Profile
          </button>
          <button
            onClick={() => {
              setOpen(false);
              if ((dependentCount ?? 0) > 0) {
                router.push(getDependentsPath(pathname));
                return;
              }
              setDependentsDialogOpen(true);
            }}
            className={menuItemClass}
          >
            <UsersRound className="size-4" />
            Dependent
          </button>
          <button
            onClick={() => {
              setOpen(false);
              setBanksAndCardsOpen(true);
            }}
            className={menuItemClass}
          >
            <Landmark className="size-4" />
            Banks and Cards
          </button>
          <button
            onClick={() => setOpen(false)}
            className={menuItemClass}
          >
            <LighteningIcon size={16} />
            Dashboard Tour
          </button>
          <button
            onClick={() => {
              setOpen(false);
              router.push(getFaqsPath(pathname));
            }}
            className={menuItemClass}
          >
            <CircleHelp className="size-4" />
            FAQs
          </button>
          <div className="px-3 py-2">
            <button
              onClick={() => {
                setOpen(false);
                setRiskAssessmentOpen(true);
              }}
              className="flex w-full items-center gap-3 text-sm text-meristem-grey-600 dark:text-meristem-grey-300 mb-2 hover:text-meristem-grey-800 dark:hover:text-dark-100 transition-colors"
            >
              <ClipboardList className="size-4" />
              Risk Assessment
            </button>
            <div className="flex items-center rounded-md bg-meristem-grey-150 p-0.5 dark:bg-meristem-grey-800">
              <button
                onClick={() => setTheme("light")}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  mounted && currentTheme === "light"
                    ? "bg-white text-meristem-grey-700 shadow-sm dark:bg-dark-600 dark:text-dark-100"
                    : "text-meristem-grey-500 dark:text-meristem-grey-400"
                }`}
              >
                Light
              </button>
              <button
                onClick={() => setTheme("dark")}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  mounted && currentTheme === "dark"
                    ? "bg-white text-meristem-grey-700 shadow-sm dark:bg-dark-600 dark:text-dark-100"
                    : "text-meristem-grey-500 dark:text-meristem-grey-400"
                }`}
              >
                Dark
              </button>
            </div>
          </div>
        </div>
        <div className="border-t py-1">
          <button
            onClick={() => {
              setOpen(false);
              logout();
            }}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-error hover:bg-error/10 transition-colors"
          >
            <LogOut className="size-4" />
            Log Out
          </button>
        </div>
      </PopoverContent>
    </Popover>

    <RiskAssessmentDialog
      key={existingProfile?.type ?? "no-profile"}
      open={riskAssessmentOpen}
      onOpenChange={setRiskAssessmentOpen}
      existingProfile={existingProfile}
    />

    <DependentsEmptyDialog
      open={dependentsDialogOpen}
      onOpenChange={setDependentsDialogOpen}
      onAddDependent={() => {
        setDependentsDialogOpen(false);
        setCreateDependentOpen(true);
      }}
    />

    <DependentProfileFormDialog
      open={createDependentOpen}
      onOpenChange={setCreateDependentOpen}
      onCreated={() => {
        toast.success("Dependent profile created successfully.");
        router.push(getDependentsPath(pathname));
      }}
    />

    <BanksAndCardsDialog
      open={banksAndCardsOpen}
      onOpenChange={setBanksAndCardsOpen}
    />
    </>
  );
}

//Just for a deployment test
function MobileMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex size-10 items-center justify-center rounded-lg hover:bg-meristem-grey-100 dark:hover:bg-meristem-grey-800 lg:hidden"
      aria-label="Toggle menu"
    >
      <Menu className="size-6 text-meristem-grey-600 dark:text-meristem-grey-300" />
    </button>
  );
}

function DependentProfileBadge() {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border border-meristem-grey-150 bg-msbl-green-175 px-2 py-1 text-[10px] font-medium leading-none whitespace-nowrap text-meristem-grey-650 dark:border-dark-300 dark:bg-dark-700 dark:text-dark-100 sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs lg:text-sm"
      aria-label="Dependent profile mode"
    >
      <UsersRound className="size-3 sm:size-3.5 lg:size-4" />
      <span className="sm:hidden">Dependent</span>
      <span className="hidden sm:inline">Dependent profile</span>
    </span>
  );
}

function isMsblDashboardPath(pathname: string | null) {
  if (!pathname) return false;
  return pathname === "/msbl" || pathname.startsWith("/msbl/");
}

function MsblStockSearch() {
  const router = useRouter();
  const [value, setValue] = useState("");

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    const trimmed = value.trim();
    router.push(
      trimmed
        ? `/msbl/buy-stocks?q=${encodeURIComponent(trimmed)}`
        : "/msbl/buy-stocks"
    );
  };

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-meristem-grey-300 dark:text-dark-200" />
      <Input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Search for stocks"
        className="h-10 w-72 rounded-lg border-meristem-grey-150 bg-[#F7F7F7] pl-9 text-sm dark:border-dark-500 dark:bg-dark-700"
      />
    </div>
  );
}

export function DashboardHeader() {
  const pathname = usePathname();
  const { user, isLoading } = useUser();
  const { subsidiary } = useSubsidiary();
  const { toggleSidebar, isMobile } = useSidebar();
  const greeting = useGreeting();
  const showMarketStatus = isMsblDashboardPath(pathname);
  const [isDependentFlow, setIsDependentFlow] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  useEffect(() => {
    const updateDependentFlow = () => {
      const params = new URLSearchParams(window.location.search);
      setIsDependentFlow(!!params.get("dependentCustomerId"));
    };

    updateDependentFlow();
    window.addEventListener("popstate", updateDependentFlow);

    return () => {
      window.removeEventListener("popstate", updateDependentFlow);
    };
  }, [pathname]);

  const firstName = isLoading ? "" : user?.firstName || "User";
  const lastName = isLoading ? "" : user?.lastName || "";
  const dependentCount = isLoading ? 0 : user?.dependentCount ?? 0;

  return (
    <>
      <NotificationsSheet
        open={notificationsOpen}
        onOpenChange={setNotificationsOpen}
      />
    <motion.header
      className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-meristem-grey-150 bg-white px-4 dark:border-dark-300 dark:bg-dark-800 lg:h-20 lg:px-8"
      {...headerSlideDown}
    >
      <div className="flex items-center gap-4">
        {isMobile ? (
          <MeristemLogo />
        ) : (
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-medium text-meristem-grey-500 dark:text-dark-100 lg:text-xl">
                {greeting.text}, {firstName}
              </h1>
              <span className="text-xl" role="img" aria-label="greeting">
                {greeting.emoji}
              </span>
            </div>
            <p className="text-xs font-light text-meristem-grey-400 dark:text-meristem-grey-300">
              {subsidiary.name.replace(/^Meristem\s+/, "")}
            </p>
          </div>
        )}
      </div>

      {showMarketStatus && !isMobile && (
        <div className="hidden flex-1 justify-center px-4 lg:flex">
          <MsblStockSearch />
        </div>
      )}

      <div className="flex items-center gap-1.5 sm:gap-2.5 lg:gap-6">
        {isDependentFlow && <DependentProfileBadge />}
        {showMarketStatus && <MsblMarketStatus />}
        <NotificationButton
          isMobile={isMobile}
          onClick={() => setNotificationsOpen(true)}
        />
        <UserMenu
          firstName={firstName}
          lastName={lastName}
          avatarUrl={user?.avatarUrl}
          dependentCount={dependentCount}
          pathname={pathname}
          isMobile={isMobile}
        />
        {isMobile && <MobileMenuButton onClick={toggleSidebar} />}
      </div>
    </motion.header>
    </>
  );
}
