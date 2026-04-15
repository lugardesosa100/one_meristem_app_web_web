import {
  ShieldCheck,
} from "lucide-react";
import { SubsidiaryConfig, SubsidiaryId } from "@/lib/types/subsidiary";
import {
  DashboardIcon,
  WalletIcon,
  SavingsIcon,
  SubsidiaryIcon,
  LearnIcon,
  SettingsIcon,
  HomeIconInactive,
  WalletIconInactive,
  SavingsIconInactive,
  SubsidiaryIconInactive,
} from "@/components/svgs";

export const SUBSIDIARY_CONFIGS: Record<SubsidiaryId, SubsidiaryConfig> = {
  msbl: {
    id: "msbl",
    name: "Meristem Stockbrokers",
    shortName: "MSBL",
    description: "Securities trading and investment services",
    colors: {
      primary: "#28b67a",
      primaryDark: "#24a46e",
      generalColor: {
        green: {
          50: "#eaf8f2",
          100: "#dff4eb",
          200: "#bce8d6",
          300: "#24a46e",
          400: "#15803D",
          500: "#1e895c",
          600: "#186d49",
          700: "#125237",
          800: "#00643C",
        },
        grey: {
          50: "#f9f9f9",
          100: "#f0f0f0",
          200: "#d9d9d9",
          300: "#b3b3b3",
          400: "#8c8c8c",
          500: "#666666",
          600: "#19191B",
          700: "#1a1a1a",
          800: "#0d0d0d",
        }
      },
      accent: "#eaf8f2",
      accentDark: "#1e895c",
      50: "#eaf8f2",
      100: "#dff4eb",
      200: "#bce8d6",
      300: "#24a46e",
      400: "#209262",
      500: "#1e895c",
      600: "#186d49",
      700: "#125237",
      800: "#0e402b",
      background: "#ffffff",
      backgroundDark: "#0F0E13",
    },
    navigationItems: [
      { id: "home", label: "Dashboard", href: "/msbl", icon: DashboardIcon, inactiveIcon: HomeIconInactive },
      { id: "wallet", label: "Wallet", href: "/msbl/wallet", icon: WalletIcon, inactiveIcon: WalletIconInactive },
      { id: "savings", label: "Savings", href: "/msbl/savings", icon: SavingsIcon, inactiveIcon: SavingsIconInactive },
      {
        id: "subsidiaries",
        label: "Subsidiaries",
        href: "/msbl/subsidiaries",
        icon: SubsidiaryIcon,
        inactiveIcon: SubsidiaryIconInactive,
      },
      { id: "learn", label: "Learn", href: "/msbl/learn", icon: LearnIcon },
      { id: "settings", label: "Settings", href: "/msbl/settings", icon: SettingsIcon },
    ],
  },
  mwml: {
    id: "mwml",
    name: "Meristem Wealth Management",
    shortName: "MWML",
    description: "Wealth management and advisory services",
    colors: {
      primary: "#9253a1",
      primaryDark: "#834b91",
      generalColor: {
        green: {
          50: "#eaf8f2",
          100: "#dff4eb",
          200: "#bce8d6",
          300: "#24a46e",
          400: "#15803D",
          500: "#1e895c",
          600: "#186d49",
          700: "#125237",
          800: "#00643C",
        },
        grey: {
          50: "#f9f9f9",
          100: "#f0f0f0",
          200: "#d9d9d9",
          300: "#b3b3b3",
          400: "#8c8c8c",
          500: "#666666",
          600: "#19191B",
          700: "#1a1a1a",
          800: "#0d0d0d",
        }
      },
      accent: "#f4eef6",
      accentDark: "#6e3e79",
      50: "#f4eef6",
      100: "#efe5f1",
      200: "#ddcae2",
      300: "#834b91",
      400: "#754281",
      500: "#6e3e79",
      600: "#583261",
      700: "#422548",
      800: "#331d38",
      background: "#ffffff",
      backgroundDark: "#0F0E13",
    },
    navigationItems: [
      { id: "home", label: "Dashboard", href: "/mwml", icon: DashboardIcon, inactiveIcon: HomeIconInactive },
      { id: "wallet", label: "Wallet", href: "/mwml/wallet", icon: WalletIcon, inactiveIcon: WalletIconInactive },
      { id: "savings", label: "Savings", href: "/mwml/savings", icon: SavingsIcon, inactiveIcon: SavingsIconInactive },
      {
        id: "subsidiaries",
        label: "Subsidiaries",
        href: "/mwml/subsidiaries",
        icon: SubsidiaryIcon,
        inactiveIcon: SubsidiaryIconInactive,
      },
      { id: "learn", label: "Learn", href: "/mwml/learn", icon: LearnIcon },
      { id: "settings", label: "Settings", href: "/mwml/settings", icon: SettingsIcon },
    ],
  },
  trustees: {
    id: "trustees",
    name: "Meristem Trustees Limited",
    shortName: "MTL",
    description: "Trust and estate management services",
    colors: {
      primary: "#5091cd",
      primaryDark: "#4883b9",
      generalColor: {
        green: {
          50: "#eaf8f2",
          100: "#dff4eb",
          200: "#bce8d6",
          300: "#24a46e",
          400: "#15803D",
          500: "#1e895c",
          600: "#186d49",
          700: "#125237",
          800: "#00643C",
        },
        grey: {
          50: "#f9f9f9",
          100: "#f0f0f0",
          200: "#d9d9d9",
          300: "#b3b3b3",
          400: "#8c8c8c",
          500: "#666666",
          600: "#19191B",
          700: "#1a1a1a",
          800: "#0d0d0d",
        }
      },
      accent: "#eef4fa",
      accentDark: "#3c6d9a",
      50: "#eef4fa",
      100: "#e5eff8",
      200: "#c9ddf0",
      300: "#4883b9",
      400: "#4074a4",
      500: "#3c6d9a",
      600: "#30577b",
      700: "#24415c",
      800: "#1c3348",
      background: "#ffffff",
      backgroundDark: "#0F0E13",
    },
    navigationItems: [
      { id: "home", label: "Dashboard", href: "/trustees", icon: DashboardIcon, inactiveIcon: HomeIconInactive },
      {
        id: "estate-tools",
        label: "Estate Tools",
        href: "/trustees/estate-tools",
        icon: ShieldCheck,
      },
      {
        id: "subsidiaries",
        label: "Subsidiaries",
        href: "/trustees/subsidiaries",
        icon: SubsidiaryIcon,
        inactiveIcon: SubsidiaryIconInactive,
      },
      { id: "learn", label: "Learn", href: "/trustees/learn", icon: LearnIcon },
      { id: "settings", label: "Settings", href: "/trustees/settings", icon: SettingsIcon },
    ],
  },
};

export function getSubsidiaryConfig(id: SubsidiaryId): SubsidiaryConfig {
  return SUBSIDIARY_CONFIGS[id];
}

export function getSubsidiaryFromPath(pathname: string): SubsidiaryId | null {
  if (pathname.startsWith("/msbl")) return "msbl";
  if (pathname.startsWith("/mwml")) return "mwml";
  if (pathname.startsWith("/trustees")) return "trustees";
  return null;
}
