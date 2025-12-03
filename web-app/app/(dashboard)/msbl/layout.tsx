import { SubsidiaryProvider } from "@/components/providers/subsidiary-provider";
import { DashboardLayout } from "@/components/dashboard";
import { ReactNode } from "react";

export default function MSBLLayout({ children }: { children: ReactNode }) {
  return (
    <SubsidiaryProvider subsidiaryId="msbl">
      <DashboardLayout>{children}</DashboardLayout>
    </SubsidiaryProvider>
  );
}

