import { ChatButton } from "@/components/chat-button";
import { OnboardingFooter } from "@/components/onboarding/onboarding-footer";
import { OnboardingLayoutClient } from "@/components/onboarding/onboarding-layout-client";
import { ThemeToggle } from "@/components/onboarding/theme-toggle";
import { ReactNode } from "react";

export default function OnboardingLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="relative flex-1 overflow-hidden bg-[#e8ede9] dark:bg-dark-450">
        <div
          className="absolute inset-0 z-0 opacity-100 dark:opacity-50"
          style={{
            backgroundImage: "url('/images/onboarding-background.svg')",
          }}
        />

        <OnboardingLayoutClient>{children}</OnboardingLayoutClient>

        <ThemeToggle />

        <ChatButton />
      </div>

      <OnboardingFooter />
    </div>
  );
}
