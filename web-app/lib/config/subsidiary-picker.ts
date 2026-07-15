import {
  MsblIcon,
  WealthIcon,
  TrusteeIcon,
  RegistrarIcon,
  LifestyleIcon,
} from "@/components/svgs";
import type { NavIcon, SubsidiaryId } from "@/lib/types/subsidiary";

export interface SubsidiaryPickerItem {
  id: SubsidiaryId | "lifestyle";
  title: string;
  description: string;
  href: string;
  icon: NavIcon;
  iconColor: string;
  bgColor: string;
}

export const SUBSIDIARY_PICKER_ITEMS: SubsidiaryPickerItem[] = [
  {
    id: "mwml",
    title: "Wealth Management",
    description:
      "Invest in mutual funds and other financial instruments and access wealth management services designed to grow.",
    href: "/mwml",
    icon: WealthIcon,
    iconColor: "#A875B4",
    bgColor: "#A875B4",
  },
  {
    id: "msbl",
    title: "Stockbroking",
    description:
      "Buy and sell stocks with real-time market prices, reliable trade execution, and clear visibility of your portfolio",
    href: "/msbl",
    icon: MsblIcon,
    iconColor: "#28B67A",
    bgColor: "#28b67a",
  },
  {
    id: "mrpsl",
    title: "Registrars & Probate",
    description:
      "Professional management of share records, probate processes, and estate administration to ensure compliance.",
    href: "/mrpsl",
    icon: RegistrarIcon,
    iconColor: "#FBB255",
    bgColor: "#FBB255",
  },
  {
    id: "trustees",
    title: "Trustee Services",
    description:
      "Manage and protect assets through formal trust arrangements designed to safeguard and transfer wealth.",
    href: "/trustees",
    icon: TrusteeIcon,
    iconColor: "#5091CD",
    bgColor: "#5091cd",
  },
  {
    id: "lifestyle",
    title: "Lifestyle Solutions",
    description: "Get more done with solutions built to cater to your daily living",
    href: "#",
    icon: LifestyleIcon,
    iconColor: "#003DA5",
    bgColor: "#003DA5",
  },
];
