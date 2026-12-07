"use client";

import { useMemo, useState } from "react";
import { CalendarCheck, Check, Clock3, Save, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, StatCard } from "@/components/shared/page";
import { Avatar, Badge, Button, Card, CardContent } from "@/components/ui";
import { NativeSelect } from "@/components/ui/select";
import { attendance as initialAttendance, batches, students } from "@/lib/mock-data";
import { cn, formatDate } from "@/lib/utils";
import type { AttendanceRecord, AttendanceStatus } from "@/types";

const dates = Array.from({ length: 12 }, (_, index) => `2026-11-${String(index + 1).padStart(2, "0")}`);

export function AttendancePage() {
  const [records, setRecords] = useState(initialAttendance);
  const [date, setDate] = useState("2026-11-12");
  const [batchId, setBatchId] = useState("all");
  const visibleStudents = useMemo(() => students.filter((student) => batchId === "all" || student.batchId === batchId), [batchId]);
  const dayRecords = records.filter((record) => record.date === date && visibleStudents.some((student) => student.id === record.studentId));
  const count = (status: AttendanceStatus) => dayRecords.filter((record) => record.status === status).length;

  function getStatus(studentId: string) {
    return dayRecords.find((record) => record.studentId === studentId)?.status ?? "present";
  }

  function setStatus(studentId: string, status: AttendanceStatus) {
    setRecords((current) => {
      const existing = current.find((record) => record.studentId === studentId && record.date === date);
      if (existing) return current.map((record) => record.id === existing.id ? { ...record, status } : record);
      const student = students.find((item) => item.id === studentId);
      const record: AttendanceRecord = { id: `att-${studentId}-${date}`, studentId, batchId: student?.batchId ?? "", date, status };
      return [...current, record];
    });
  }

  function markAll(status: AttendanceStatus) {
    visibleStudents.forEach((student) => setStatus(student.id, status));
  }

  return (
    <div>
      <PageHeader title="Attendance" description="Track and manage daily student attendance" action={<Button onClick={() => toast.success("Attendance saved successfully")}><Save className="h-4 w-4" />Save attendance</Button>} />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Present" value={String(count("present"))} helper={`${visibleStudents.length} students`} icon={Check} tone="emerald" />
        <StatCard title="Late arrivals" value={String(count("late"))} helper="Marked for today" icon={Clock3} tone="amber" />
        <StatCard title="Absent" value={String(count("absent"))} helper={formatDate(date)} icon={X} tone="rose" />
      </div>
      <Card className="mt-5">
        <CardContent className="space-y-4 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              <NativeSelect value={date} onChange={(event) => setDate(event.target.value)} className="w-44">{dates.map((item) => <option key={item} value={item}>{formatDate(item)}</option>)}</NativeSelect>
              <NativeSelect value={batchId} onChange={(event) => setBatchId(event.target.value)} className="w-44"><option value="all">All batches</option>{batches.map((batch) => <option key={batch.id} value={batch.id}>{batch.name}</option>)}</NativeSelect>
            </div>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => markAll("present")}>Mark all present</Button><Button variant="outline" size="sm" onClick={() => markAll("absent")}>Mark all absent</Button></div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-sm">
              <thead><tr className="border-y bg-slate-50/70 text-left text-xs font-medium uppercase tracking-wide text-slate-500"><th className="px-4 py-3">Student</th><th className="px-4 py-3">Batch</th><th className="px-4 py-3">Overall attendance</th><th className="px-4 py-3 text-center">Status</th><th className="px-4 py-3 text-right">Mark attendance</th></tr></thead>
              <tbody className="divide-y">
                {visibleStudents.map((student) => {
                  const status = getStatus(student.id);
                  return <tr key={student.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5"><div className="flex items-center gap-3"><Avatar name={student.fullName} className="h-8 w-8" /><div><p className="font-medium">{student.fullName}</p><p className="text-xs text-muted-foreground">{student.studentId}</p></div></div></td>
                    <td className="px-4 py-3.5 text-slate-600">{batches.find((batch) => batch.id === student.batchId)?.name}</td>
                    <td className="px-4 py-3.5"><div className="flex items-center gap-2"><div className="h-1.5 w-20 rounded-full bg-slate-100"><div className="h-1.5 rounded-full bg-indigo-500" style={{ width: `${student.attendancePercentage}%` }} /></div><span className="text-xs text-muted-foreground">{student.attendancePercentage}%</span></div></td>
                    <td className="px-4 py-3.5 text-center"><Badge variant={status === "present" ? "success" : status === "late" ? "warning" : "danger"}>{status}</Badge></td>
                    <td className="px-4 py-3.5"><div className="flex justify-end gap-1"><Button size="sm" variant={status === "present" ? "default" : "outline"} className={cn(status === "present" && "bg-emerald-600 hover:bg-emerald-700")} onClick={() => setStatus(student.id, "present")}>Present</Button><Button size="sm" variant={status === "late" ? "default" : "outline"} className={cn(status === "late" && "bg-amber-500 hover:bg-amber-600")} onClick={() => setStatus(student.id, "late")}>Late</Button><Button size="sm" variant={status === "absent" ? "destructive" : "outline"} onClick={() => setStatus(student.id, "absent")}>Absent</Button></div></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-indigo-50 p-3 text-sm text-indigo-700"><CalendarCheck className="h-4 w-4 shrink-0" />Attendance is recorded for {formatDate(date)}. Use the status buttons to update individual records.</div>
        </CardContent>
      </Card>
    </div>
  );
}