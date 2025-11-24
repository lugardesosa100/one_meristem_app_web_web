import { SignUpForm } from "@/components/sign-up-form";
import { ThemeToggle } from "@/components/theme-toggle";
import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";

export default function SignUpPage() {
  // console.log("baseURL =====>", process.env.NEXT_PUBLIC_API_BASE_URL);
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#e8ede9] dark:bg-[#2d3330]">
      <div
        className="absolute inset-0 z-0 opacity-100 dark:opacity-50"
        style={{
          backgroundImage: "url('/images/onboarding-background.svg')",
        }}
      />

      <div className="relative z-10 flex min-h-screen flex-col lg:flex-row lg:items-start">
        <div className="flex flex-1 flex-col items-start text-left px-6 py-12 xs:items-center xs:text-center lg:items-start lg:text-left lg:pl-[195px] lg:pr-0 lg:py-36">
          <div className="mb-8 lg:mb-12">
            <Image
              src="/images/meristem-logo-light.svg"
              alt="Meristem Logo"
              width={150}
              height={40}
              className="hidden dark:block"
              priority
            />
            <Image
              src="/images/meristem-logo-dark.svg"
              alt="Meristem Logo"
              width={150}
              height={40}
              className="dark:hidden"
              priority
            />
          </div>

          <div className="space-y-4">
            <p className="text-2xl font-medium text-meristem-grey-600 dark:text-[#F2F2F2] 2xl:text-5xl">
              Let&apos;s get started{" "}
              <span
                className="inline-block"
                role="img"
                aria-label="celebration"
              >
                🎉
              </span>
            </p>
            <p className="text-sm text-meristem-grey-200 dark:text-meristem-grey-200 2xl:text-lg">
              Create your one Meristem Account today!
            </p>
          </div>
        </div>

        <div className="flex flex-1 items-start justify-center px-6 py-12 lg:pr-[88px] lg:pl-0 lg:py-36">
          <div className="w-full max-w-xl">
            <SignUpForm />

            <div className="mt-8 text-center lg:text-right">
              <p className="text-sm text-meristem-grey-400 dark:text-meristem-grey-300">
                Already have an account?{" "}
                <Link
                  href="/sign-in"
                  className="font-medium text-meristem-green hover:underline dark:text-meristem-green-300"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      <ThemeToggle />

      <button
        className="fixed bottom-6 right-6 z-50 flex size-14 items-center justify-center rounded-full bg-meristem-green shadow-lg transition-all hover:scale-105 hover:shadow-xl dark:bg-meristem-green-300"
        aria-label="Open chat"
      >
        <MessageCircle className="size-6 text-white dark:text-meristem-grey-900" />
      </button>
    </div>
  );
}
