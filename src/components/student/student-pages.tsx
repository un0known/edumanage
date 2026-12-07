import Link from "next/link";
import { ArrowRight, Award, BookOpen, CalendarCheck, CheckCircle2, Clock3, CreditCard, FileText, Megaphone, TrendingUp } from "lucide-react";
import { PageHeader, StatCard } from "@/components/shared/page";
import { Avatar, Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { announcements, attendance, batches, courses, examinations, getBatchName, getCourseName, getTeacherName, payments, results, students } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/utils";

const student = students[0];
const batch = batches.find((item) => item.id === student.batchId);
const course = courses.find((item) => item.id === student.courseId);
const studentPayments = payments.filter((payment) => payment.studentId === student.id);
const studentResults = results.filter((result) => result.studentId === student.id);
const studentAttendance = attendance.filter((record) => record.studentId === student.id);
const publishedAnnouncements = announcements.filter((announcement) => announcement.status === "published" && (announcement.audience === "all" || announcement.audience === "students" || announcement.batchId === student.batchId));

export function StudentDashboard() {
  const present = studentAttendance.filter((record) => record.status === "present").length;
  const attendanceRate = Math.round((present / studentAttendance.length) * 100);
  const latestResult = studentResults[0];
  return (
    <div>
      <PageHeader title={`Welcome back, ${student.fullName.split(" ")[0]}!`} description="Here's your learning overview for today." action={<Button asChild><Link href="/student/timetable">View timetable</Link></Button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Attendance" value={`${attendanceRate}%`} helper="This month" icon={CalendarCheck} tone="emerald" />
        <StatCard title="Enrolled course" value={course?.code ?? "—"} helper={course?.name} icon={BookOpen} tone="indigo" />
        <StatCard title="Latest result" value={latestResult ? `${Math.round((latestResult.obtainedMarks / latestResult.totalMarks) * 100)}%` : "—"} helper={latestResult ? `Grade ${latestResult.grade}` : "No results yet"} icon={Award} tone="violet" />
        <StatCard title="Fee status" value={student.feeStatus} helper={formatCurrency(studentPayments.reduce((total, payment) => total + payment.totalAmount - payment.paidAmount, 0))} icon={CreditCard} tone="amber" />
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex-row items-center justify-between"><div><CardTitle>Today&apos;s schedule</CardTitle><p className="mt-1 text-sm text-muted-foreground">{batch?.name} · {batch?.days.join(", ")}</p></div><Button variant="ghost" size="sm" asChild><Link href="/student/timetable">Full timetable<ArrowRight className="h-4 w-4" /></Link></Button></CardHeader>
          <CardContent className="space-y-3">
            {[
              { time: "07:00 – 08:30", subject: "Physics", teacher: "Dr. Neha Verma", room: "Room 101" },
              { time: "08:45 – 10:15", subject: "Mathematics", teacher: "Rajesh Kumar", room: "Room 101" },
              { time: "11:00 – 12:30", subject: "Chemistry", teacher: "Priya Menon", room: "Lab 2" },
            ].map((item) => <div key={item.subject} className="flex items-center gap-4 rounded-lg border p-4"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><Clock3 className="h-5 w-5" /></div><div className="flex-1"><p className="text-sm font-medium">{item.subject}</p><p className="text-xs text-muted-foreground">{item.teacher} · {item.room}</p></div><p className="text-sm font-medium text-slate-600">{item.time}</p></div>)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>My batch</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3"><Avatar name={student.fullName} className="h-12 w-12 text-sm" /><div><p className="font-medium">{student.fullName}</p><p className="text-xs text-muted-foreground">{student.studentId}</p></div></div>
            <div className="space-y-3 border-t pt-4 text-sm"><div className="flex justify-between gap-3"><span className="text-muted-foreground">Course</span><span className="text-right font-medium">{getCourseName(student.courseId)}</span></div><div className="flex justify-between gap-3"><span className="text-muted-foreground">Batch</span><span className="font-medium">{getBatchName(student.batchId)}</span></div><div className="flex justify-between gap-3"><span className="text-muted-foreground">Class teacher</span><span className="font-medium">{getTeacherName(batch?.teacherId ?? "")}</span></div><div className="flex justify-between gap-3"><span className="text-muted-foreground">Timing</span><span className="font-medium">{batch?.startTime}–{batch?.endTime}</span></div></div>
            <Button variant="outline" className="w-full" asChild><Link href="/student/profile">View my profile</Link></Button>
          </CardContent>
        </Card>
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between"><CardTitle>Recent results</CardTitle><Button variant="ghost" size="sm" asChild><Link href="/student/results">View all<ArrowRight className="h-4 w-4" /></Link></Button></CardHeader>
          <CardContent><div className="divide-y">{studentResults.map((result) => { const exam = examinations.find((item) => item.id === result.examinationId); return <div key={result.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600"><FileText className="h-4 w-4" /></div><div className="flex-1"><p className="text-sm font-medium">{exam?.name}</p><p className="text-xs text-muted-foreground">{exam?.subject}</p></div><div className="text-right"><p className="text-sm font-semibold">{result.obtainedMarks}/{result.totalMarks}</p><Badge variant={result.status === "pass" ? "success" : "danger"}>{result.grade}</Badge></div></div>; })}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center justify-between"><CardTitle>Announcements</CardTitle><Button variant="ghost" size="sm" asChild><Link href="/student/announcements">View all<ArrowRight className="h-4 w-4" /></Link></Button></CardHeader>
          <CardContent><div className="space-y-3">{publishedAnnouncements.slice(0, 3).map((announcement) => <div key={announcement.id} className="rounded-lg border p-3"><div className="flex items-center gap-2"><Megaphone className="h-4 w-4 text-indigo-600" /><p className="text-sm font-medium">{announcement.title}</p></div><p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{announcement.content}</p></div>)}</div></CardContent>
        </Card>
      </div>
    </div>
  );
}

export function StudentProfile() {
  return (
    <div>
      <PageHeader title="My profile" description="Your personal, academic, and guardian information" />
      <div className="grid gap-5 lg:grid-cols-3">
        <Card><CardContent className="flex flex-col items-center p-6 text-center"><Avatar name={student.fullName} className="h-20 w-20 text-xl" /><h2 className="mt-4 text-lg font-semibold">{student.fullName}</h2><p className="text-sm text-muted-foreground">{student.studentId}</p><Badge className="mt-2" variant="success">{student.status}</Badge><div className="mt-5 w-full space-y-3 border-t pt-4 text-left text-sm"><div className="flex justify-between"><span className="text-muted-foreground">Course</span><span className="font-medium">{course?.code}</span></div><div className="flex justify-between"><span className="text-muted-foreground">Batch</span><span className="font-medium">{batch?.name}</span></div><div className="flex justify-between"><span className="text-muted-foreground">Admitted</span><span className="font-medium">{formatDate(student.admissionDate)}</span></div></div></CardContent></Card>
        <div className="space-y-5 lg:col-span-2">
          <Card><CardHeader><CardTitle>Personal information</CardTitle></CardHeader><CardContent className="grid gap-4 sm:grid-cols-2"><div><p className="text-xs text-muted-foreground">Email address</p><p className="mt-1 text-sm font-medium">{student.email}</p></div><div><p className="text-xs text-muted-foreground">Phone number</p><p className="mt-1 text-sm font-medium">{student.phone}</p></div><div><p className="text-xs text-muted-foreground">Date of birth</p><p className="mt-1 text-sm font-medium">{formatDate(student.dateOfBirth)}</p></div><div><p className="text-xs text-muted-foreground">Gender</p><p className="mt-1 text-sm font-medium capitalize">{student.gender}</p></div><div className="sm:col-span-2"><p className="text-xs text-muted-foreground">Address</p><p className="mt-1 text-sm font-medium">{student.address}</p></div></CardContent></Card>
          <Card><CardHeader><CardTitle>Parent / guardian</CardTitle></CardHeader><CardContent className="grid gap-4 sm:grid-cols-2"><div><p className="text-xs text-muted-foreground">Parent name</p><p className="mt-1 text-sm font-medium">{student.parentName}</p></div><div><p className="text-xs text-muted-foreground">Contact number</p><p className="mt-1 text-sm font-medium">{student.parentPhone}</p></div></CardContent></Card>
        </div>
      </div>
    </div>
  );
}

export function StudentAttendance() {
  const present = studentAttendance.filter((record) => record.status === "present").length;
  const late = studentAttendance.filter((record) => record.status === "late").length;
  const absent = studentAttendance.filter((record) => record.status === "absent").length;
  return (
    <div>
      <PageHeader title="My attendance" description="Your attendance record for November 2026" />
      <div className="grid gap-4 sm:grid-cols-4"><StatCard title="Overall" value={`${student.attendancePercentage}%`} icon={TrendingUp} tone="indigo" /><StatCard title="Present" value={String(present)} helper="days" icon={CheckCircle2} tone="emerald" /><StatCard title="Late" value={String(late)} helper="days" icon={Clock3} tone="amber" /><StatCard title="Absent" value={String(absent)} helper="days" icon={CalendarCheck} tone="rose" /></div>
      <Card className="mt-5"><CardContent className="p-5"><h2 className="mb-4 text-base font-semibold">Daily records</h2><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-y bg-slate-50/70 text-left text-xs uppercase tracking-wide text-slate-500"><th className="px-4 py-3">Date</th><th className="px-4 py-3">Batch</th><th className="px-4 py-3">Status</th></tr></thead><tbody className="divide-y">{studentAttendance.slice().reverse().map((record) => <tr key={record.id}><td className="px-4 py-3">{formatDate(record.date)}</td><td className="px-4 py-3 text-slate-600">{getBatchName(record.batchId)}</td><td className="px-4 py-3"><Badge variant={record.status === "present" ? "success" : record.status === "late" ? "warning" : "danger"}>{record.status}</Badge></td></tr>)}</tbody></table></div></CardContent></Card>
    </div>
  );
}

export function StudentFees() {
  const total = studentPayments.reduce((sum, payment) => sum + payment.totalAmount, 0);
  const paid = studentPayments.reduce((sum, payment) => sum + payment.paidAmount, 0);
  return (
    <div>
      <PageHeader title="My fees" description="Fee summary and payment history" />
      <div className="grid gap-4 sm:grid-cols-3"><StatCard title="Total fee" value={formatCurrency(total)} icon={CreditCard} tone="indigo" /><StatCard title="Amount paid" value={formatCurrency(paid)} icon={CheckCircle2} tone="emerald" /><StatCard title="Balance" value={formatCurrency(total - paid)} icon={Clock3} tone="amber" /></div>
      <Card className="mt-5"><CardContent className="p-5"><h2 className="mb-4 text-base font-semibold">Payment history</h2><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-sm"><thead><tr className="border-y bg-slate-50/70 text-left text-xs uppercase tracking-wide text-slate-500"><th className="px-4 py-3">Receipt</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Method</th><th className="px-4 py-3">Status</th></tr></thead><tbody className="divide-y">{studentPayments.map((payment) => <tr key={payment.id}><td className="px-4 py-3 font-medium text-slate-500">{payment.receiptNumber}</td><td className="px-4 py-3">{payment.paymentDate ? formatDate(payment.paymentDate) : "—"}</td><td className="px-4 py-3 font-medium">{formatCurrency(payment.paidAmount)}</td><td className="px-4 py-3 capitalize text-slate-600">{payment.method}</td><td className="px-4 py-3"><Badge variant={payment.status === "paid" ? "success" : payment.status === "overdue" ? "danger" : "warning"}>{payment.status}</Badge></td></tr>)}</tbody></table></div></CardContent></Card>
    </div>
  );
}

export function StudentResults() {
  return (
    <div>
      <PageHeader title="My results" description="Your examination scores and grades" />
      <div className="grid gap-4 md:grid-cols-2">{studentResults.map((result) => { const exam = examinations.find((item) => item.id === result.examinationId); const percentage = Math.round((result.obtainedMarks / result.totalMarks) * 100); return <Card key={result.id}><CardContent className="p-5"><div className="flex items-start justify-between"><div><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{exam?.subject}</p><h2 className="mt-1 text-base font-semibold">{exam?.name}</h2><p className="mt-1 text-xs text-muted-foreground">{exam ? formatDate(exam.date) : ""}</p></div><Badge variant={result.status === "pass" ? "success" : "danger"}>{result.status}</Badge></div><div className="mt-5 flex items-end justify-between"><div><p className="text-3xl font-semibold">{result.obtainedMarks}<span className="text-base font-normal text-muted-foreground">/{result.totalMarks}</span></p><p className="mt-1 text-sm text-muted-foreground">{percentage}% · Grade {result.grade}</p></div><div className={`flex h-12 w-12 items-center justify-center rounded-full text-sm font-semibold ${result.status === "pass" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>{result.grade}</div></div><div className="mt-4 h-2 rounded-full bg-slate-100"><div className={`h-2 rounded-full ${result.status === "pass" ? "bg-emerald-500" : "bg-rose-500"}`} style={{ width: `${percentage}%` }} /></div></CardContent></Card>; })}</div>
      {studentResults.length === 0 && <Card><CardContent className="py-12 text-center text-sm text-muted-foreground">No results have been published yet.</CardContent></Card>}
    </div>
  );
}

const timetable = [
  { day: "Monday", classes: [{ time: "07:00–08:30", subject: "Physics", teacher: "Dr. Neha Verma" }, { time: "08:45–10:15", subject: "Mathematics", teacher: "Rajesh Kumar" }] },
  { day: "Tuesday", classes: [{ time: "07:00–08:30", subject: "Chemistry", teacher: "Priya Menon" }, { time: "08:45–10:15", subject: "Physics", teacher: "Dr. Neha Verma" }] },
  { day: "Wednesday", classes: [{ time: "07:00–08:30", subject: "Mathematics", teacher: "Rajesh Kumar" }, { time: "08:45–10:15", subject: "Chemistry", teacher: "Priya Menon" }] },
  { day: "Thursday", classes: [{ time: "07:00–08:30", subject: "Physics", teacher: "Dr. Neha Verma" }, { time: "08:45–10:15", subject: "Mathematics", teacher: "Rajesh Kumar" }] },
  { day: "Friday", classes: [{ time: "07:00–08:30", subject: "Chemistry", teacher: "Priya Menon" }, { time: "08:45–10:15", subject: "Physics", teacher: "Dr. Neha Verma" }] },
  { day: "Saturday", classes: [{ time: "09:00–11:00", subject: "Weekly Test & Doubt Session", teacher: "All faculty" }] },
];

export function StudentTimetable() {
  return (
    <div>
      <PageHeader title="My timetable" description={`${batch?.name} · ${batch?.startTime}–${batch?.endTime}`} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{timetable.map((day) => <Card key={day.day}><CardHeader><CardTitle className="flex items-center gap-2"><CalendarCheck className="h-4 w-4 text-indigo-600" />{day.day}</CardTitle></CardHeader><CardContent className="space-y-3">{day.classes.map((item) => <div key={item.time} className="rounded-lg border p-3"><p className="text-sm font-medium">{item.subject}</p><p className="mt-1 text-xs text-muted-foreground">{item.teacher}</p><p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-indigo-600"><Clock3 className="h-3.5 w-3.5" />{item.time}</p></div>)}</CardContent></Card>)}</div>
    </div>
  );
}

export function StudentAnnouncements() {
  return (
    <div>
      <PageHeader title="Announcements" description="Latest updates from your institute" />
      <div className="space-y-3">{publishedAnnouncements.map((announcement) => <Card key={announcement.id}><CardContent className="flex gap-4 p-5"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><Megaphone className="h-5 w-5" /></div><div><div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">{announcement.title}</h2><Badge variant="outline" className="capitalize">{announcement.audience}</Badge></div><p className="mt-2 text-sm leading-6 text-slate-600">{announcement.content}</p><p className="mt-3 text-xs text-muted-foreground">By {announcement.author} · {formatDate(announcement.createdAt)}</p></div></CardContent></Card>)}</div>
    </div>
  );
}