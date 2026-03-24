import { LucideIcon } from "lucide-react";

export type SubsidiaryId = "msbl" | "mwml" | "trustees";

export interface SubsidiaryColors {
  primary: string;
  primaryDark: string;
  accent: string;
  accentDark: string;
  50: string;
  100: string;
  200: string;
  300: string;
  400: string;
  500: string;
  600: string;
  700: string;
  800: string;
  generalColor?: {
    green: {
      50: string;
      100: string;
      200: string;
      300: string;
      400: string;
      500: string;
      600: string;
      700: string;
      800: string;
    }
  },
  background: string;
  backgroundDark: string;
}

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string | number;
}

export interface SubsidiaryConfig {
  id: SubsidiaryId;
  name: string;
  shortName: string;
  description: string;
  colors: SubsidiaryColors;
  navigationItems: NavigationItem[];
}
