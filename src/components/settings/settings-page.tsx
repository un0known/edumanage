"use client";

import { useState } from "react";
import { Bell, Building2, Save, Shield, User } from "lucide-react";
import { toast } from "sonner";
import { PageHeader} from "@/components/shared/page";
import { Button, Card, CardContent} from "@/components/ui";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { institute } from "@/lib/mock-data";
import { ChangePasswordForm } from "@/components/settings/change-password-form";
import { ProfileForm } from "@/components/settings/profile-form";
import { InstituteForm } from "@/components/settings/institute-form";

export function SettingsPage() {
  const [tab, setTab] = useState("institute");
  const [notifications, setNotifications] = useState({ admissions: true, fees: true, attendance: false, announcements: true });

  function save(event: React.FormEvent) {
    event.preventDefault();
    toast.success("Settings saved successfully");
  }

  return (
    <div>
      <PageHeader title="Settings" description="Manage your institute profile, account, and preferences" />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList><TabsTrigger value="institute"><Building2 className="mr-1.5 h-4 w-4" />Institute</TabsTrigger><TabsTrigger value="account"><User className="mr-1.5 h-4 w-4" />Account</TabsTrigger><TabsTrigger value="notifications"><Bell className="mr-1.5 h-4 w-4" />Notifications</TabsTrigger></TabsList>

        {/* INSTITUTE tab: still sample data for now, we connect it next */}
        <TabsContent value="institute">
          <Card><CardContent className="p-5"><InstituteForm /></CardContent></Card>
        </TabsContent>

        {/* ACCOUNT tab: real profile form and real change password form */}
        <TabsContent value="account">
          <div className="grid gap-5 lg:grid-cols-2">
            <Card><CardContent className="p-5"><ProfileForm /></CardContent></Card>
            <Card>
              <CardContent className="space-y-4 p-5">
                <div className="flex items-center gap-2"><Shield className="h-5 w-5 text-indigo-600" /><h2 className="text-base font-semibold">Change password</h2></div>
                <p className="text-sm text-muted-foreground">Use a strong password to keep your account secure.</p>
                <ChangePasswordForm />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="notifications">
          <Card><CardContent className="p-5">
            <form onSubmit={save} className="space-y-5">
              <div><h2 className="text-base font-semibold">Notification preferences</h2><p className="text-sm text-muted-foreground">Choose which updates you want to receive.</p></div>
              <div className="divide-y">
                {[
                  { key: "admissions", title: "New admissions", description: "Get notified when a student enrolls" },
                  { key: "fees", title: "Fee payments", description: "Receive updates about payments and overdue fees" },
                  { key: "attendance", title: "Attendance alerts", description: "Daily attendance summary and absence alerts" },
                  { key: "announcements", title: "Announcements", description: "Updates about institute announcements" },
                ].map((item) => <label key={item.key} className="flex cursor-pointer items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"><div><p className="text-sm font-medium">{item.title}</p><p className="text-sm text-muted-foreground">{item.description}</p></div><input type="checkbox" checked={notifications[item.key as keyof typeof notifications]} onChange={(event) => setNotifications((current) => ({ ...current, [item.key]: event.target.checked }))} className="h-4 w-4 rounded border-slate-300 text-indigo-600" /></label>)}
              </div>
              <div className="flex justify-end border-t pt-4"><Button type="submit"><Save className="h-4 w-4" />Save preferences</Button></div>
            </form>
          </CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}