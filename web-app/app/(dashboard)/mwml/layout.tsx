import { SubsidiaryProvider } from "@/components/providers/subsidiary-provider";
import { DashboardLayout } from "@/components/dashboard";
import { SubsidiaryGuard } from "@/components/dashboard/subsidiary-guard";
import { ReactNode } from "react";

export default function MWMLLayout({ children }: { children: ReactNode }) {
  return (
    <SubsidiaryProvider subsidiaryId="mwml">
      <SubsidiaryGuard instrumentCode="MWML">
        <DashboardLayout>{children}</DashboardLayout>
      </SubsidiaryGuard>
    </SubsidiaryProvider>
  );
}

