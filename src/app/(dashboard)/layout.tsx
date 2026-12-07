"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ownerNavigation } from "@/constants/navigation";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell navigation={ownerNavigation}>{children}</DashboardShell>;
}
