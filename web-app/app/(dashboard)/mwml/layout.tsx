import { SubsidiaryProvider } from "@/components/providers/subsidiary-provider";
import { DashboardLayout } from "@/components/dashboard";
import { ReactNode } from "react";

export default function MWMLLayout({ children }: { children: ReactNode }) {
  return (
    <SubsidiaryProvider subsidiaryId="mwml">
      <DashboardLayout>{children}</DashboardLayout>
    </SubsidiaryProvider>
  );
}

