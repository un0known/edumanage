"use client";

import { useMemo, useState } from "react";
import { Award, Download, TrendingUp, Users } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, StatCard, DataTableShell } from "@/components/shared/page";
import { Avatar, Badge, Button, Card, CardContent } from "@/components/ui";
import { NativeSelect } from "@/components/ui/select";
import { examinations, results, students } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";

export function ResultsPage() {
  const [examId, setExamId] = useState("all");
  const [status, setStatus] = useState<"all" | "pass" | "fail">("all");
  const filtered = useMemo(() => results.filter((result) => (examId === "all" || result.examinationId === examId) && (status === "all" || result.status === status)), [examId, status]);
  const average = filtered.length ? Math.round(filtered.reduce((total, result) => total + (result.obtainedMarks / result.totalMarks) * 100, 0) / filtered.length) : 0;
  const passRate = filtered.length ? Math.round((filtered.filter((result) => result.status === "pass").length / filtered.length) * 100) : 0;
  const topper = filtered.length ? filtered.reduce((top, result) => result.obtainedMarks > top.obtainedMarks ? result : top, filtered[0]) : null;

  return (
    <div>
      <PageHeader title="Results" description="Review examination performance and publish results" action={<Button variant="outline" onClick={() => toast.success("Results exported successfully")}><Download className="h-4 w-4" />Export results</Button>} />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Average score" value={`${average}%`} helper="Across filtered results" icon={TrendingUp} tone="indigo" />
        <StatCard title="Pass rate" value={`${passRate}%`} helper={`${filtered.filter((result) => result.status === "pass").length} students passed`} icon={Award} tone="emerald" />
        <StatCard title="Top performer" value={topper ? students.find((student) => student.id === topper.studentId)?.fullName.split(" ")[0] ?? "—" : "—"} helper={topper ? `${topper.obtainedMarks}/${topper.totalMarks} marks` : "No results"} icon={Users} tone="amber" />
      </div>
      <Card className="mt-5">
        <CardContent className="space-y-4 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div><h2 className="text-base font-semibold">Student results</h2><p className="text-sm text-muted-foreground">Detailed marks and grades by examination</p></div>
            <div className="flex flex-wrap gap-2"><NativeSelect value={examId} onChange={(event) => setExamId(event.target.value)} className="w-56"><option value="all">All examinations</option>{examinations.map((exam) => <option key={exam.id} value={exam.id}>{exam.name}</option>)}</NativeSelect><NativeSelect value={status} onChange={(event) => setStatus(event.target.value as "all" | "pass" | "fail")} className="w-32"><option value="all">All results</option><option value="pass">Pass</option><option value="fail">Fail</option></NativeSelect></div>
          </div>
          <DataTableShell>
            <table className="w-full min-w-[850px] text-sm">
              <thead><tr className="border-y bg-slate-50/70 text-left text-xs font-medium uppercase tracking-wide text-slate-500"><th className="px-4 py-3">Student</th><th className="px-4 py-3">Examination</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Marks</th><th className="px-4 py-3">Percentage</th><th className="px-4 py-3">Grade</th><th className="px-4 py-3">Result</th></tr></thead>
              <tbody className="divide-y">
                {filtered.map((result) => {
                  const student = students.find((item) => item.id === result.studentId);
                  const exam = examinations.find((item) => item.id === result.examinationId);
                  const percentage = Math.round((result.obtainedMarks / result.totalMarks) * 100);
                  return <tr key={result.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5"><div className="flex items-center gap-3"><Avatar name={student?.fullName ?? "Unknown"} className="h-8 w-8" /><div><p className="font-medium">{student?.fullName}</p><p className="text-xs text-muted-foreground">{student?.studentId}</p></div></div></td>
                    <td className="px-4 py-3.5"><p className="text-slate-700">{exam?.name}</p><p className="text-xs text-muted-foreground">{exam?.subject}</p></td>
                    <td className="px-4 py-3.5 text-slate-600">{exam ? formatDate(exam.date) : "—"}</td>
                    <td className="px-4 py-3.5 font-medium">{result.obtainedMarks}/{result.totalMarks}</td>
                    <td className="px-4 py-3.5"><div className="flex items-center gap-2"><div className="h-1.5 w-20 rounded-full bg-slate-100"><div className={`h-1.5 rounded-full ${result.status === "pass" ? "bg-emerald-500" : "bg-rose-500"}`} style={{ width: `${percentage}%` }} /></div><span className="text-xs text-muted-foreground">{percentage}%</span></div></td>
                    <td className="px-4 py-3.5"><Badge variant={result.status === "pass" ? "default" : "danger"}>{result.grade}</Badge></td>
                    <td className="px-4 py-3.5"><Badge variant={result.status === "pass" ? "success" : "danger"}>{result.status}</Badge></td>
                  </tr>;
                })}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="py-12 text-center text-sm text-muted-foreground">No results match the selected filters.</div>}
          </DataTableShell>
        </CardContent>
      </Card>
    </div>
  );
}