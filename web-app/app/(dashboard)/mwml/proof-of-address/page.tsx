"use client";

import { useRouter } from "next/navigation";
import { ProofOfAddressFlow } from "@/components/dashboard/proof-of-address-flow";

export default function ProofOfAddressPage() {
  const router = useRouter();

  return (
    <ProofOfAddressFlow
      onBack={() => router.back()}
      onComplete={() => router.push("/mwml")}
    />
  );
}
