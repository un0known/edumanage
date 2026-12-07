"use client";

import { useMemo, useState } from "react";
import { CalendarDays, ClipboardList, Clock3, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, DataTableShell, FormField, TableToolbar } from "@/components/shared/page";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Badge, Button, Card, CardContent, Input } from "@/components/ui";
import { NativeSelect } from "@/components/ui/select";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { batches, courses, examinations as initialExaminations } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import type { Examination, ExamStatus } from "@/types";

type ExamForm = Omit<Examination, "id">;

const emptyForm: ExamForm = { name: "", batchId: "", courseId: "", subject: "", date: "", startTime: "", duration: 90, totalMarks: 100, passingMarks: 35, status: "upcoming" };

export function ExaminationsPage() {
  const [examinations, setExaminations] = useState(initialExaminations);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | ExamStatus>("all");
  const [editing, setEditing] = useState<Examination | null>(null);
  const [form, setForm] = useState<ExamForm>(emptyForm);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<Examination | null>(null);

  const filtered = useMemo(() => examinations.filter((exam) => {
    const matchesSearch = [exam.name, exam.subject].some((value) => value.toLowerCase().includes(search.toLowerCase()));
    return matchesSearch && (status === "all" || exam.status === status);
  }), [examinations, search, status]);

  function openDialog(exam?: Examination) {
    setEditing(exam ?? null);
    setForm(exam ? { ...exam } : emptyForm);
    setDialogOpen(true);
  }

  function saveExam(event: React.FormEvent) {
    event.preventDefault();
    const value = { ...form, id: editing?.id ?? `exam-${crypto.randomUUID()}`, duration: Number(form.duration), totalMarks: Number(form.totalMarks), passingMarks: Number(form.passingMarks) };
    setExaminations((items) => editing ? items.map((item) => item.id === editing.id ? value : item) : [value, ...items]);
    toast.success(editing ? "Examination updated" : "Examination scheduled");
    setDialogOpen(false);
  }

  function update<K extends keyof ExamForm>(key: K, value: ExamForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <div>
      <PageHeader title="Examinations" description="Schedule tests and manage examination details" action={<Button onClick={() => openDialog()}><Plus className="h-4 w-4" />Schedule exam</Button>} />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="flex items-center gap-3 p-5"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><ClipboardList className="h-5 w-5" /></div><div><p className="text-sm text-muted-foreground">Total exams</p><p className="text-xl font-semibold">{examinations.length}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-5"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><CalendarDays className="h-5 w-5" /></div><div><p className="text-sm text-muted-foreground">Upcoming</p><p className="text-xl font-semibold">{examinations.filter((exam) => exam.status === "upcoming").length}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-5"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><Clock3 className="h-5 w-5" /></div><div><p className="text-sm text-muted-foreground">Completed</p><p className="text-xl font-semibold">{examinations.filter((exam) => exam.status === "completed").length}</p></div></CardContent></Card>
      </div>
      <Card>
        <CardContent className="space-y-4 p-5">
          <TableToolbar search={search} onSearch={setSearch} placeholder="Search examinations...">
            <NativeSelect value={status} onChange={(event) => setStatus(event.target.value as "all" | ExamStatus)} className="w-36"><option value="all">All statuses</option><option value="upcoming">Upcoming</option><option value="ongoing">Ongoing</option><option value="completed">Completed</option></NativeSelect>
          </TableToolbar>
          <DataTableShell>
            <table className="w-full min-w-[1000px] text-sm">
              <thead><tr className="border-y bg-slate-50/70 text-left text-xs font-medium uppercase tracking-wide text-slate-500"><th className="px-4 py-3">Examination</th><th className="px-4 py-3">Batch</th><th className="px-4 py-3">Date & time</th><th className="px-4 py-3">Duration</th><th className="px-4 py-3">Marks</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
              <tbody className="divide-y">
                {filtered.map((exam) => <tr key={exam.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5"><p className="font-medium">{exam.name}</p><p className="text-xs text-muted-foreground">{exam.subject} · {courses.find((course) => course.id === exam.courseId)?.code}</p></td>
                  <td className="px-4 py-3.5 text-slate-600">{batches.find((batch) => batch.id === exam.batchId)?.name}</td>
                  <td className="px-4 py-3.5"><p className="text-slate-600">{formatDate(exam.date)}</p><p className="text-xs text-muted-foreground">{exam.startTime}</p></td>
                  <td className="px-4 py-3.5 text-slate-600">{exam.duration} min</td>
                  <td className="px-4 py-3.5"><p className="font-medium">{exam.totalMarks}</p><p className="text-xs text-muted-foreground">Pass: {exam.passingMarks}</p></td>
                  <td className="px-4 py-3.5"><Badge variant={exam.status === "completed" ? "success" : exam.status === "ongoing" ? "warning" : "default"}>{exam.status}</Badge></td>
                  <td className="px-4 py-3.5"><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDialog(exam)} aria-label={`Edit ${exam.name}`}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" className="h-8 w-8 text-rose-600 hover:bg-rose-50" onClick={() => setDeleting(exam)} aria-label={`Delete ${exam.name}`}><Trash2 className="h-4 w-4" /></Button></div></td>
                </tr>)}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="py-12 text-center text-sm text-muted-foreground">No examinations match your filters.</div>}
          </DataTableShell>
        </CardContent>
      </Card>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent title={editing ? "Edit examination" : "Schedule examination"} description="Set examination details, marks, and schedule." className="max-w-2xl">
          <form onSubmit={saveExam} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Exam name" required><Input value={form.name} onChange={(event) => update("name", event.target.value)} required /></FormField>
              <FormField label="Subject" required><Input value={form.subject} onChange={(event) => update("subject", event.target.value)} required /></FormField>
              <FormField label="Course" required><NativeSelect value={form.courseId} onChange={(event) => update("courseId", event.target.value)} required><option value="">Select course</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}</NativeSelect></FormField>
              <FormField label="Batch" required><NativeSelect value={form.batchId} onChange={(event) => update("batchId", event.target.value)} required><option value="">Select batch</option>{batches.map((batch) => <option key={batch.id} value={batch.id}>{batch.name}</option>)}</NativeSelect></FormField>
              <FormField label="Date" required><Input type="date" value={form.date} onChange={(event) => update("date", event.target.value)} required /></FormField>
              <FormField label="Start time" required><Input type="time" value={form.startTime} onChange={(event) => update("startTime", event.target.value)} required /></FormField>
              <FormField label="Duration (minutes)"><Input type="number" min="1" value={form.duration} onChange={(event) => update("duration", Number(event.target.value))} /></FormField>
              <FormField label="Status"><NativeSelect value={form.status} onChange={(event) => update("status", event.target.value as ExamStatus)}><option value="upcoming">Upcoming</option><option value="ongoing">Ongoing</option><option value="completed">Completed</option></NativeSelect></FormField>
              <FormField label="Total marks"><Input type="number" min="1" value={form.totalMarks} onChange={(event) => update("totalMarks", Number(event.target.value))} /></FormField>
              <FormField label="Passing marks"><Input type="number" min="0" value={form.passingMarks} onChange={(event) => update("passingMarks", Number(event.target.value))} /></FormField>
            </div>
            <div className="flex justify-end gap-2 border-t pt-4"><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit">{editing ? "Save changes" : "Schedule exam"}</Button></div>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)} title="Delete examination?" description={`This will remove ${deleting?.name ?? "this examination"} and its schedule.`} onConfirm={() => { setExaminations((items) => items.filter((item) => item.id !== deleting?.id)); toast.success("Examination deleted"); }} />
    </div>
  );
}