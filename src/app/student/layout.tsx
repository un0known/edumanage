"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { studentNavigation } from "@/constants/navigation";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell navigation={studentNavigation} isStudent>{children}</DashboardShell>;
}
