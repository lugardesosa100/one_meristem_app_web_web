"use client";

import Image from "next/image";
import {
  MsblIcon,
  WealthIcon,
  TrusteeIcon,
  RegistrarIcon,
  FinanceIcon,
} from "@/components/svgs";
import { SubsidiaryCard } from "@/components/dashboard/subsidiary-card";
import { ChatButton } from "@/components/chat-button";

const subsidiaries = [
  {
    title: "Stockbroking",
    description:
      "Buy and sell stocks with real-time market prices, reliable trade execution, and clear visibility of your portfolio",
    href: "/msbl",
    icon: <MsblIcon size={28} color="#28B67A" />,
    bgColor: "#28b67a",
  },
  {
    title: "Wealth Management",
    description:
      "Invest in mutual funds and other financial instruments and access wealth management services designed to grow.",
    href: "/mwml",
    icon: <WealthIcon size={28} color="#A875B4" />,
    bgColor: "#A875B4",
  },
  {
    title: "Trustee Services",
    description:
      "Manage and protect assets through formal trust arrangements designed to safeguard and transfer wealth.",
    href: "/trustees",
    icon: <TrusteeIcon size={28} color="#5091CD" />,
    bgColor: "#5091cd",
  },
  {
    title: "Registrars & Probate",
    description:
      "Professional management of share records, probate processes, and estate administration to ensure compliance.",
    href: "#",
    icon: <RegistrarIcon size={24} color="#FBB255" />,
    bgColor: "#FBB255",
  },
  {
    title: "Finance & Loans",
    description:
      "Access financing solutions and loan options designed to support personal and business funding needs.",
    href: "#",
    icon: <FinanceIcon size={28} color="#003DA5" />,
    bgColor: "#003DA5",
  },
];

export default function LandingPage() {
  return (
    <div className="relative flex min-h-screen flex-col bg-neutral-50 dark:bg-dark-800">
      {/* Header - Mobile */}
      <header className="px-6 pt-8 lg:hidden">
        <Image
          src="/images/meristem-logo-dark.svg"
          alt="Meristem Logo"
          width={140}
          height={36}
          className="dark:hidden"
          priority
        />
        <Image
          src="/images/meristem-logo-light.svg"
          alt="Meristem Logo"
          width={140}
          height={36}
          className="hidden dark:block"
          priority
        />
      </header>

      {/* Main Content */}
      <main className="flex flex-1 flex-col px-6 py-8 lg:px-24 lg:py-16">
        <h1 className="mb-8 text-2xl font-normal tracking-tight text-meristem-grey-425 dark:text-meristem-grey-100 lg:text-3xl">
          What would you like to do today?
        </h1>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {subsidiaries.slice(0, 3).map((sub) => (
            <SubsidiaryCard
              key={sub.title}
              title={sub.title}
              description={sub.description}
              href={sub.href}
              icon={sub.icon}
              bgColor={sub.bgColor}
            />
          ))}
        </div>

        <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
          {subsidiaries.slice(3).map((sub) => (
            <div key={sub.title} className="w-full sm:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)]">
              <SubsidiaryCard
                title={sub.title}
                description={sub.description}
                href={sub.href}
                icon={sub.icon}
                bgColor={sub.bgColor}
              />
            </div>
          ))}
        </div>
      </main>

      <ChatButton />
    </div>
  );
}
