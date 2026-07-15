import { SubsidiaryProvider } from "@/components/providers/subsidiary-provider";
import { DashboardLayout } from "@/components/dashboard";
import { SubsidiaryGuard } from "@/components/dashboard/subsidiary-guard";
import { ReactNode } from "react";

export default function TrusteesLayout({ children }: { children: ReactNode }) {
  return (
    <SubsidiaryProvider subsidiaryId="trustees">
      <SubsidiaryGuard instrumentCode="MTL">
        <DashboardLayout>{children}</DashboardLayout>
      </SubsidiaryGuard>
    </SubsidiaryProvider>
  );
}

