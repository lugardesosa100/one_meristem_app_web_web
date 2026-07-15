import { SubsidiaryProvider } from "@/components/providers/subsidiary-provider";
import { DashboardLayout } from "@/components/dashboard";
import { SubsidiaryGuard } from "@/components/dashboard/subsidiary-guard";
import { ReactNode } from "react";

export default function MSBLLayout({ children }: { children: ReactNode }) {
  return (
    <SubsidiaryProvider subsidiaryId="msbl">
      <SubsidiaryGuard instrumentCode="MSBL">
        <DashboardLayout>{children}</DashboardLayout>
      </SubsidiaryGuard>
    </SubsidiaryProvider>
  );
}

