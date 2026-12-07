import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, CalendarCheck, CreditCard, Mail, MapPin, Pencil, Phone } from "lucide-react";
import { PageHeader } from "@/components/shared/page";
import { Avatar, Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { attendance, getBatchName, getCourseName, getStudent, payments, results } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="py-12 text-center text-sm text-muted-foreground">Loading student...</div>}><StudentDetailContent params={params} /></Suspense>;
}

async function StudentDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const student = getStudent(id);
  if (!student) notFound();
  const studentPayments = payments.filter((payment) => payment.studentId === student.id);
  const studentResults = results.filter((result) => result.studentId === student.id);
  const studentAttendance = attendance.filter((record) => record.studentId === student.id);
  const present = studentAttendance.filter((record) => record.status === "present").length;
  const attendanceRate = studentAttendance.length ? Math.round((present / studentAttendance.length) * 100) : student.attendancePercentage;

  return (
    <div>
      <PageHeader title="Student details" description={`Complete profile and academic record for ${student.fullName}`} action={<div className="flex gap-2"><Button variant="outline" asChild><Link href="/students"><ArrowLeft className="h-4 w-4" />Back</Link></Button><Button asChild><Link href={`/students/${student.id}/edit`}><Pencil className="h-4 w-4" />Edit student</Link></Button></div>} />
      <div className="grid gap-5 lg:grid-cols-3">
        <Card><CardContent className="flex flex-col items-center p-6 text-center"><Avatar name={student.fullName} className="h-20 w-20 text-xl" /><h2 className="mt-4 text-lg font-semibold">{student.fullName}</h2><p className="text-sm text-muted-foreground">{student.studentId}</p><Badge className="mt-2" variant={student.status === "active" ? "success" : "secondary"}>{student.status}</Badge><div className="mt-5 w-full space-y-3 border-t pt-4 text-left text-sm"><div className="flex items-center gap-2 text-slate-600"><Mail className="h-4 w-4 text-slate-400" />{student.email}</div><div className="flex items-center gap-2 text-slate-600"><Phone className="h-4 w-4 text-slate-400" />{student.phone}</div><div className="flex items-start gap-2 text-slate-600"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />{student.address}</div></div></CardContent></Card>
        <div className="space-y-5 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-3"><Card><CardContent className="p-5"><div className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarCheck className="h-4 w-4" />Attendance</div><p className="mt-2 text-2xl font-semibold">{attendanceRate}%</p></CardContent></Card><Card><CardContent className="p-5"><div className="flex items-center gap-2 text-sm text-muted-foreground"><CreditCard className="h-4 w-4" />Fee status</div><p className="mt-2 text-2xl font-semibold capitalize">{student.feeStatus}</p></CardContent></Card><Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Results</p><p className="mt-2 text-2xl font-semibold">{studentResults.length}</p></CardContent></Card></div>
          <Card><CardHeader><CardTitle>Academic information</CardTitle></CardHeader><CardContent className="grid gap-4 sm:grid-cols-2"><div><p className="text-xs text-muted-foreground">Course</p><p className="mt-1 text-sm font-medium">{getCourseName(student.courseId)}</p></div><div><p className="text-xs text-muted-foreground">Batch</p><p className="mt-1 text-sm font-medium">{getBatchName(student.batchId)}</p></div><div><p className="text-xs text-muted-foreground">Admission date</p><p className="mt-1 text-sm font-medium">{formatDate(student.admissionDate)}</p></div><div><p className="text-xs text-muted-foreground">Date of birth</p><p className="mt-1 text-sm font-medium">{formatDate(student.dateOfBirth)}</p></div><div><p className="text-xs text-muted-foreground">Parent / guardian</p><p className="mt-1 text-sm font-medium">{student.parentName}</p></div><div><p className="text-xs text-muted-foreground">Parent phone</p><p className="mt-1 text-sm font-medium">{student.parentPhone}</p></div></CardContent></Card>
          <Card><CardHeader><CardTitle>Payment history</CardTitle></CardHeader><CardContent><div className="divide-y">{studentPayments.map((payment) => <div key={payment.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0"><div><p className="text-sm font-medium">{payment.receiptNumber}</p><p className="text-xs text-muted-foreground">{payment.paymentDate ? formatDate(payment.paymentDate) : "Not paid"}</p></div><div className="text-right"><p className="text-sm font-semibold">{formatCurrency(payment.paidAmount)}</p><Badge variant={payment.status === "paid" ? "success" : payment.status === "overdue" ? "danger" : "warning"}>{payment.status}</Badge></div></div>)}</div></CardContent></Card>
        </div>
      </div>
    </div>
  );
}