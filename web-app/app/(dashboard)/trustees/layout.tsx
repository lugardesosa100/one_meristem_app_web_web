import { SubsidiaryProvider } from "@/components/providers/subsidiary-provider";
import { DashboardLayout } from "@/components/dashboard";
import { ReactNode } from "react";

export default function TrusteesLayout({ children }: { children: ReactNode }) {
  return (
    <SubsidiaryProvider subsidiaryId="trustees">
      <DashboardLayout>{children}</DashboardLayout>
    </SubsidiaryProvider>
  );
}

