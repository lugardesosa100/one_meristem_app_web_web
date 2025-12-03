import { LucideIcon } from "lucide-react";

export type SubsidiaryId = "msbl" | "mwml" | "trustees";

export interface SubsidiaryColors {
  primary: string;
  primaryDark: string;
  accent: string;
  accentDark: string;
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
