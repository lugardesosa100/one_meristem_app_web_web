"use client";

import { useRouter } from "next/navigation";
import { MsblAccountSetup } from "@/components/dashboard/msbl-account-setup";

export default function MsblSetupPage() {
  const router = useRouter();

  return (
    <MsblAccountSetup
      onBack={() => router.back()}
      onContinue={() => router.push("/msbl")}
    />
  );
}
