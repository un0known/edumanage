"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Bell, ChevronDown, HelpCircle, Menu, PanelLeftClose, Search } from "lucide-react";
import { Avatar, Button, Input } from "@/components/ui";
import { pageTitles } from "@/constants/navigation";
import { roleLabels, useSessionUser, logout, logoutEverywhere } from "@/lib/session";

export function Header({ onMenuClick, onToggleSidebar, collapsed }: { onMenuClick: () => void; onToggleSidebar: () => void; collapsed: boolean }) {
  const pathname = usePathname();
  const [search, setSearch] = useState("");
  const isStudent = pathname.startsWith("/student");
  // const user = isStudent ? { name: students[0].fullName, role: "Student", email: students[0].email } : { name: "Aarav Sharma", role: "Institute Owner", email: "admin@apexlearning.in" };
  const sessionUser = useSessionUser();
  const user = sessionUser
    ? { name: sessionUser.name, role: roleLabels[sessionUser.role], email: sessionUser.email }
    : { name: "Guest", role: "Not signed in", email: "-" };
  const title = pageTitles[pathname] ?? "EduManage";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-white/95 px-4 backdrop-blur lg:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenuClick} aria-label="Open navigation"><Menu className="h-5 w-5" /></Button>
      <Button variant="ghost" size="icon" className="hidden lg:inline-flex" onClick={onToggleSidebar} aria-label="Toggle sidebar"><PanelLeftClose className={collapsed ? "h-5 w-5 rotate-180" : "h-5 w-5"} /></Button>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold lg:hidden">{title}</p>
        <p className="hidden text-2xl font-bold text-muted-foreground lg:block">{sessionUser?.institute?.name ?? ""}</p>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <div className="relative hidden md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search anything..." className="w-56 pl-9 lg:w-64" aria-label="Global search" />
        </div>
        <Button variant="ghost" size="icon" aria-label="Help"><HelpCircle className="h-5 w-5" /></Button>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications"><Bell className="h-5 w-5" /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" /></Button>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-slate-50">
            <Avatar name={user.name} className="h-8 w-8" />
            <div className="hidden text-left lg:block">
              <p className="text-sm font-medium leading-tight">{user.name}</p>
              <p className="text-xs text-muted-foreground">{user.role}</p>
            </div>
            <ChevronDown className="hidden h-4 w-4 text-slate-400 lg:block" />
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="end" sideOffset={8} className="z-50 w-52 rounded-lg border bg-white p-1.5 shadow-lg">
              <DropdownMenu.Label className="px-2 py-1.5 text-xs text-muted-foreground">Signed in as<br /><span className="font-medium text-slate-900">{user.email}</span></DropdownMenu.Label>
              <DropdownMenu.Separator className="my-1 h-px bg-slate-100" />
              <DropdownMenu.Item asChild><a href={isStudent ? "/student/profile" : "/settings"} className="block rounded-md px-2 py-2 text-sm hover:bg-slate-100">Profile settings</a></DropdownMenu.Item>
              <DropdownMenu.Item asChild><a href={isStudent ? "/dashboard" : "/student/dashboard"} className="block rounded-md px-2 py-2 text-sm hover:bg-slate-100">{isStudent ? "Owner view" : "Student view"}</a></DropdownMenu.Item>
              <DropdownMenu.Separator className="my-1 h-px bg-slate-100" />
              <DropdownMenu.Item asChild>
                <a
                  href="/login"
                  onClick={async (e) => {
                    e.preventDefault(); // stop the instant jump to /login
                    await logout(); // end the login on the server, then clear this tab
                    window.location.href = "/login"; // now go to the login page
                  }}
                  className="block rounded-md px-2 py-2 text-sm text-rose-600 hover:bg-rose-50"
                >
                  Sign out
                </a>
              </DropdownMenu.Item>
              <DropdownMenu.Item asChild>
                <a
                  href="/login"
                  onClick={async (e) => {
                    e.preventDefault(); // stop the instant jump to /login
                    await logoutEverywhere(); // ends every login of this user, on every device
                    window.location.href = "/login";
                  }}
                  className="block rounded-md px-2 py-2 text-sm text-rose-600 hover:bg-rose-50"
                >
                  Sign out of all devices
                </a>
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}
