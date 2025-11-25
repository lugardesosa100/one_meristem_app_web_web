import { ThemeToggle } from "@/components/onboarding/theme-toggle";
import { MessageCircle } from "lucide-react";
import { ReactNode } from "react";
import { OnboardingLayoutClient } from "@/components/onboarding/onboarding-layout-client";
import { OnboardingFooter } from "@/components/onboarding/onboarding-footer";

export default function OnboardingLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="relative flex-1 overflow-hidden bg-[#e8ede9] dark:bg-[#2d3330]">
        <div
          className="absolute inset-0 z-0 opacity-100 dark:opacity-50"
          style={{
            backgroundImage: "url('/images/onboarding-background.svg')",
          }}
        />

        <OnboardingLayoutClient>{children}</OnboardingLayoutClient>

        <ThemeToggle />

        <button
          className="fixed bottom-20 right-10 z-50 flex size-14 items-center justify-center rounded-full bg-meristem-green shadow-lg transition-all hover:scale-105 hover:shadow-xl dark:bg-[#009E5D]"
          aria-label="Open chat"
        >
          <MessageCircle className="size-6 text-white" />
        </button>
      </div>

      <OnboardingFooter />
    </div>
  );
}
