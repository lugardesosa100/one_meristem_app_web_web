import { SubsidiaryProvider } from "@/components/providers/subsidiary-provider";
import { SubsidiaryGuard } from "@/components/dashboard/subsidiary-guard";
import { ReactNode } from "react";

export default function MRPSLLayout({ children }: { children: ReactNode }) {
  return (
    <SubsidiaryProvider subsidiaryId="mrpsl">
      <SubsidiaryGuard instrumentCode="MRPSL">
        {children}
      </SubsidiaryGuard>
    </SubsidiaryProvider>
  );
}
