"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuthStore } from "@/store";
import { useUserProfile } from "@/hooks/use-user";

interface SubsidiaryGuardProps {
  children: React.ReactNode;
  /** Instrument code as returned by the profile API, e.g. "MWML", "MSBL", "MTL" */
  instrumentCode: string;
}

export function SubsidiaryGuard({ children, instrumentCode }: SubsidiaryGuardProps) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { isLoading } = useUserProfile();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setAllowed(true);
      return;
    }

    if (isLoading) return;

    const hasInstrument = user?.userInstruments?.some((i) => i.code === instrumentCode);
    if (hasInstrument) {
      setAllowed(true);
    } else {
      router.replace("/landing");
    }
  }, [isAuthenticated, user, instrumentCode, router, isLoading]);

  if (!allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="size-6 animate-spin text-meristem-grey-425" />
      </div>
    );
  }

  return <>{children}</>;
}
