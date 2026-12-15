'use client'

import { useSessionUser } from "@/lib/session";
import { useUsers } from "@/lib/use-users";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarCheck, CreditCard, GraduationCap, Megaphone, TrendingUp, Users, UserSquare2 } from "lucide-react";
import { PageHeader, StatCard } from "@/components/shared/page";
import { AttendanceChart, RevenueChart } from "@/components/dashboard/charts";
import { Avatar, Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { announcements, batches, courses, payments, students, teachers } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useCourses } from "@/lib/use-courses";

export default function DashboardPage() {
  // const recentStudents = students.slice(0, 5);
  const me = useSessionUser();
  const { users, error } = useUsers();
  const { courses: realCourses } = useCourses();
  const realStudents = users?.filter((u) => u.role === "STUDENT") ?? [];
  const realTeachers = users?.filter((u) => u.role === "TEACHER") ?? [];
  const recentStudents = [...realStudents]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);
  const pendingPayments = payments.filter((payment) => payment.status !== "paid").slice(0, 4);
  return (
    <div>
      <PageHeader
        title="Dashboard"
        // description="Welcome back, Aarav. Here's what's happening at your institute today."
        description={error ? `Could not load users: ${error}` : `Welcome back, ${me?.name ?? "there"}. Courses, revenue, charts, fees and announcements are still sample data.`}
        action={<Button asChild><Link href="/students/new">Add student</Link></Button>}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* <StatCard title="Total students" value={String(students.length)} change="+12.5%" helper="vs last month" icon={Users} tone="indigo" /> */}
        {/* <StatCard title="Total teachers" value={String(teachers.length)} change="+2" helper="this quarter" icon={UserSquare2} tone="violet" /> */}
        <StatCard title="Total students" value={users ? String(realStudents.length) : "..."} helper="in your institute" icon={Users} tone="indigo" />
        <StatCard title="Total teachers" value={users ? String(realTeachers.length) : "..."} helper="in your institute" icon={UserSquare2} tone="violet" />
        <StatCard title="Active courses" value={realCourses ? String(realCourses.filter((c) => c.status === "ACTIVE").length) : "..."} helper="in your institute" icon={BookOpen} tone="emerald" />
        <StatCard title="Monthly revenue" value={formatCurrency(674000)} change="+8.2%" helper="vs last month" icon={CreditCard} tone="amber" />
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2"><RevenueChart /></div>
        <AttendanceChart />
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div><CardTitle>Recent admissions</CardTitle><p className="mt-1 text-sm text-muted-foreground">Latest students enrolled at your institute</p></div>
            <Button variant="ghost" size="sm" asChild><Link href="/students">View all<ArrowRight className="h-4 w-4" /></Link></Button>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {/* {recentStudents.map((student) => (
                <div key={student.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <Avatar name={student.fullName} />
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{student.fullName}</p><p className="text-xs text-muted-foreground">{student.studentId} · {courses.find((course) => course.id === student.courseId)?.name}</p></div>
                  <div className="hidden text-right sm:block"><p className="text-sm text-slate-600">{formatDate(student.admissionDate)}</p><Badge variant={student.feeStatus === "paid" ? "success" : student.feeStatus === "overdue" ? "danger" : "warning"}>{student.feeStatus}</Badge></div>
                </div>
              ))} */}
              {recentStudents.map((student) => (
                <div key={student.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <Avatar name={student.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{student.name}</p>
                    <p className="text-xs text-muted-foreground">{student.email}</p>
                  </div>
                  <p className="hidden text-sm text-slate-600 sm:block">{new Date(student.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Quick overview</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 rounded-lg bg-indigo-50 p-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-indigo-600"><CalendarCheck className="h-5 w-5" /></div><div><p className="text-sm font-medium">Today&apos;s classes</p><p className="text-xs text-muted-foreground">12 sessions scheduled</p></div><span className="ml-auto text-lg font-semibold">12</span></div>
            <div className="flex items-center gap-3 rounded-lg bg-emerald-50 p-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-emerald-600"><TrendingUp className="h-5 w-5" /></div><div><p className="text-sm font-medium">Fee collection</p><p className="text-xs text-muted-foreground">Collected this month</p></div><span className="ml-auto text-sm font-semibold">₹4.8L</span></div>
            <div className="flex items-center gap-3 rounded-lg bg-amber-50 p-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-amber-600"><GraduationCap className="h-5 w-5" /></div><div><p className="text-sm font-medium">Upcoming exams</p><p className="text-xs text-muted-foreground">Scheduled this week</p></div><span className="ml-auto text-lg font-semibold">4</span></div>
            <div className="border-t pt-4">
              <p className="mb-3 text-sm font-medium">Pending fee reminders</p>
              <div className="space-y-2">{pendingPayments.map((payment) => <div key={payment.id} className="flex items-center justify-between text-sm"><span className="text-slate-600">{students.find((student) => student.id === payment.studentId)?.fullName}</span><span className="font-medium text-rose-600">{formatCurrency(payment.totalAmount - payment.paidAmount)}</span></div>)}</div>
              <Button variant="outline" size="sm" className="mt-4 w-full" asChild><Link href="/fees">View fee reports</Link></Button>
            </div>
          </CardContent>
        </Card>
      </div>
      <Card className="mt-5">
        <CardHeader className="flex-row items-center justify-between"><div><CardTitle>Recent announcements</CardTitle><p className="mt-1 text-sm text-muted-foreground">Updates shared with your institute</p></div><Button variant="ghost" size="sm" asChild><Link href="/announcements">Manage<ArrowRight className="h-4 w-4" /></Link></Button></CardHeader>
        <CardContent><div className="grid gap-3 md:grid-cols-3">{announcements.slice(0, 3).map((announcement) => <Link key={announcement.id} href="/announcements" className="rounded-lg border p-4 transition-colors hover:border-indigo-200 hover:bg-indigo-50/40"><div className="mb-2 flex items-center gap-2"><Megaphone className="h-4 w-4 text-indigo-600" /><Badge variant={announcement.status === "published" ? "success" : "secondary"}>{announcement.status}</Badge></div><p className="text-sm font-medium">{announcement.title}</p><p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{announcement.content}</p></Link>)}</div></CardContent>
      </Card>
    </div>
  );
}