"use client";

import { Suspense, useState, useEffect } from "react";
import { X } from "lucide-react";
import { Brand, SidebarNav } from "./sidebar-nav";
import { Header } from "./header";
import type { NavItem } from "@/types";
import { Button } from "@/components/ui";
import { roleLabels, useSessionUser, restoreSession } from "@/lib/session";
import { useRouter } from "next/navigation"; // NEW

export function DashboardShell({ children, navigation, isStudent = false }: { children: React.ReactNode; navigation: NavItem[]; isStudent?: boolean }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = useSessionUser();
  const router = useRouter();

  // When the app opens: restore the login from the refresh cookie.
  // If that fails (no cookie, or it expired), go to the login page.
  useEffect(() => {
    restoreSession().then((ok) => {
      if (!ok) router.replace("/login"); // change if your login page has another address
    });
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className={`fixed inset-y-0 left-0 z-40 hidden border-r bg-white transition-[width] duration-200 lg:flex lg:flex-col ${collapsed ? "w-[72px]" : "w-64"}`}>
        <Brand collapsed={collapsed} href={isStudent ? "/student/dashboard" : "/dashboard"} />
        <Suspense fallback={<nav className="flex-1" />}><SidebarNav items={navigation} collapsed={collapsed} /></Suspense>
        <div className="border-t p-3">
          <div className={`rounded-lg bg-slate-50 p-3 ${collapsed ? "text-center" : ""}`}>
            {collapsed ? <span className="text-xs font-semibold text-indigo-600">{user?.institute?.name?.[0] ?? ""}</span> : <><p className="text-xs font-medium">{user?.institute?.name ?? ""}</p><p className="mt-0.5 text-[11px] text-muted-foreground">{user ? `${roleLabels[user.role]} workspace` : "Not signed in"}</p></>}
          </div>
        </div>
      </aside>
      {mobileOpen && <div className="fixed inset-0 z-50 bg-slate-950/40 lg:hidden" onClick={() => setMobileOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-white shadow-xl transition-transform lg:hidden ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between pr-3"><Brand href={isStudent ? "/student/dashboard" : "/dashboard"} /><Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X className="h-5 w-5" /></Button></div>
        <div onClick={() => setMobileOpen(false)}><Suspense fallback={<nav className="flex-1" />}><SidebarNav items={navigation} collapsed={false} /></Suspense></div>
      </aside>
      <div className={`transition-[padding] duration-200 ${collapsed ? "lg:pl-[72px]" : "lg:pl-64"}`}>
        <Suspense fallback={<div className="h-16 border-b bg-white" />}><Header onMenuClick={() => setMobileOpen(true)} onToggleSidebar={() => setCollapsed((value) => !value)} collapsed={collapsed} /></Suspense>
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
