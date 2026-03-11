import { ChatButton } from "@/components/chat-button";
import { OnboardingFooter } from "@/components/onboarding/onboarding-footer";
import { OnboardingLayoutClient } from "@/components/onboarding/onboarding-layout-client";
import { ThemeToggle } from "@/components/onboarding/theme-toggle";
import Image from "next/image";
import { ReactNode } from "react";

export default function OnboardingLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Image
        src="/images/sky-background.jpg"
        alt=""
        fill
        priority
        className="absolute inset-0 z-0 object-cover"
      />

      <div className="absolute inset-0 z-[1] bg-black/10" />

      <div className="relative z-10 flex flex-1 flex-col">
        <OnboardingLayoutClient>{children}</OnboardingLayoutClient>

        <ThemeToggle />
      </div>

      <ChatButton />

      <div className="w-2/3 self-center pb-4">
        <OnboardingFooter variant="overlay" />

      </div>
    </div>
  );
}
