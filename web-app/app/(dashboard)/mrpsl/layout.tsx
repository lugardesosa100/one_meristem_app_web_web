import { SubsidiaryProvider } from "@/components/providers/subsidiary-provider";
import { DashboardLayout } from "@/components/dashboard";
import { SubsidiaryGuard } from "@/components/dashboard/subsidiary-guard";
import { ReactNode } from "react";

export default function MRPSLLayout({ children }: { children: ReactNode }) {
  return (
    <SubsidiaryProvider subsidiaryId="mrpsl">
      <SubsidiaryGuard instrumentCode="MRPSL">
        <DashboardLayout>{children}</DashboardLayout>
      </SubsidiaryGuard>
    </SubsidiaryProvider>
  );
}
