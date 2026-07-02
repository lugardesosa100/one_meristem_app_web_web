import { DashboardLayout } from "@/components/dashboard";
import { ReactNode } from "react";

export default function MRPSLWithLayoutLayout({ children }: { children: ReactNode }) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
