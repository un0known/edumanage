"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Clock3, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, DataTableShell, FormField, TableToolbar } from "@/components/shared/page";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Badge, Button, Card, CardContent, Input } from "@/components/ui";
import { NativeSelect } from "@/components/ui/select";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { batches as initialBatches, courses, teachers } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import type { Batch } from "@/types";

type BatchForm = Omit<Batch, "id" | "enrolledStudents" | "days"> & { days: string[] };

const emptyForm: BatchForm = { name: "", courseId: "", teacherId: "", startDate: "", endDate: "", startTime: "", endTime: "", maxStudents: 30, status: "active", days: [] };
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function BatchesPage() {
  const [batches, setBatches] = useState(initialBatches);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | Batch["status"]>("all");
  const [editing, setEditing] = useState<Batch | null>(null);
  const [form, setForm] = useState<BatchForm>(emptyForm);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<Batch | null>(null);

  const filtered = useMemo(() => batches.filter((batch) => {
    const matchesSearch = [batch.name, courses.find((course) => course.id === batch.courseId)?.name ?? ""].some((value) => value.toLowerCase().includes(search.toLowerCase()));
    return matchesSearch && (status === "all" || batch.status === status);
  }), [batches, search, status]);

  function openDialog(batch?: Batch) {
    setEditing(batch ?? null);
    setForm(batch ? { ...batch, days: batch.days } : emptyForm);
    setDialogOpen(true);
  }

  function saveBatch(event: React.FormEvent) {
    event.preventDefault();
    const value: Batch = { ...form, id: editing?.id ?? `batch-${crypto.randomUUID()}`, enrolledStudents: editing?.enrolledStudents ?? 0, maxStudents: Number(form.maxStudents) };
    setBatches((items) => editing ? items.map((item) => item.id === editing.id ? value : item) : [value, ...items]);
    toast.success(editing ? "Batch updated" : "Batch created");
    setDialogOpen(false);
  }

  function update<K extends keyof BatchForm>(key: K, value: BatchForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function toggleDay(day: string) {
    setForm((current) => ({ ...current, days: current.days.includes(day) ? current.days.filter((item) => item !== day) : [...current.days, day] }));
  }

  return (
    <div>
      <PageHeader title="Batches" description={`${batches.filter((batch) => batch.status === "active").length} active batches · ${batches.reduce((total, batch) => total + batch.enrolledStudents, 0)} enrolled students`} action={<Button onClick={() => openDialog()}><Plus className="h-4 w-4" />Create batch</Button>} />
      <Card>
        <CardContent className="space-y-4 p-5">
          <TableToolbar search={search} onSearch={setSearch} placeholder="Search batches...">
            <NativeSelect value={status} onChange={(event) => setStatus(event.target.value as "all" | Batch["status"])} className="w-36"><option value="all">All statuses</option><option value="active">Active</option><option value="upcoming">Upcoming</option><option value="completed">Completed</option></NativeSelect>
          </TableToolbar>
          <DataTableShell>
            <table className="w-full min-w-[1000px] text-sm">
              <thead><tr className="border-y bg-slate-50/70 text-left text-xs font-medium uppercase tracking-wide text-slate-500"><th className="px-4 py-3">Batch</th><th className="px-4 py-3">Schedule</th><th className="px-4 py-3">Duration</th><th className="px-4 py-3">Teacher</th><th className="px-4 py-3">Capacity</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
              <tbody className="divide-y">
                {filtered.map((batch) => {
                  const percentage = Math.round((batch.enrolledStudents / batch.maxStudents) * 100);
                  return <tr key={batch.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5"><p className="font-medium">{batch.name}</p><p className="text-xs text-muted-foreground">{courses.find((course) => course.id === batch.courseId)?.name}</p></td>
                    <td className="px-4 py-3.5"><p className="flex items-center gap-1.5 text-slate-600"><Clock3 className="h-3.5 w-3.5" />{batch.startTime}–{batch.endTime}</p><p className="mt-1 text-xs text-muted-foreground">{batch.days.join(", ")}</p></td>
                    <td className="px-4 py-3.5"><p className="flex items-center gap-1.5 text-slate-600"><CalendarDays className="h-3.5 w-3.5" />{formatDate(batch.startDate)}</p><p className="mt-1 text-xs text-muted-foreground">to {formatDate(batch.endDate)}</p></td>
                    <td className="px-4 py-3.5 text-slate-600">{teachers.find((teacher) => teacher.id === batch.teacherId)?.name}</td>
                    <td className="px-4 py-3.5"><div className="w-32"><div className="mb-1 flex justify-between text-xs"><span>{batch.enrolledStudents}/{batch.maxStudents}</span><span className="text-muted-foreground">{percentage}%</span></div><div className="h-1.5 rounded-full bg-slate-100"><div className={`h-1.5 rounded-full ${percentage > 90 ? "bg-rose-500" : "bg-indigo-500"}`} style={{ width: `${Math.min(percentage, 100)}%` }} /></div></div></td>
                    <td className="px-4 py-3.5"><Badge variant={batch.status === "active" ? "success" : batch.status === "upcoming" ? "warning" : "secondary"}>{batch.status}</Badge></td>
                    <td className="px-4 py-3.5"><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDialog(batch)} aria-label={`Edit ${batch.name}`}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" className="h-8 w-8 text-rose-600 hover:bg-rose-50" onClick={() => setDeleting(batch)} aria-label={`Delete ${batch.name}`}><Trash2 className="h-4 w-4" /></Button></div></td>
                  </tr>;
                })}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="py-12 text-center text-sm text-muted-foreground">No batches match your filters.</div>}
          </DataTableShell>
        </CardContent>
      </Card>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent title={editing ? "Edit batch" : "Create new batch"} description="Set the batch schedule, faculty, and student capacity." className="max-w-2xl">
          <form onSubmit={saveBatch} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Batch name" required><Input value={form.name} onChange={(event) => update("name", event.target.value)} required /></FormField>
              <FormField label="Course" required><NativeSelect value={form.courseId} onChange={(event) => update("courseId", event.target.value)} required><option value="">Select course</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}</NativeSelect></FormField>
              <FormField label="Class teacher" required><NativeSelect value={form.teacherId} onChange={(event) => update("teacherId", event.target.value)} required><option value="">Select teacher</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name}</option>)}</NativeSelect></FormField>
              <FormField label="Maximum students"><Input type="number" min="1" value={form.maxStudents} onChange={(event) => update("maxStudents", Number(event.target.value))} /></FormField>
              <FormField label="Start date"><Input type="date" value={form.startDate} onChange={(event) => update("startDate", event.target.value)} /></FormField>
              <FormField label="End date"><Input type="date" value={form.endDate} onChange={(event) => update("endDate", event.target.value)} /></FormField>
              <FormField label="Start time"><Input type="time" value={form.startTime} onChange={(event) => update("startTime", event.target.value)} /></FormField>
              <FormField label="End time"><Input type="time" value={form.endTime} onChange={(event) => update("endTime", event.target.value)} /></FormField>
              <FormField label="Status"><NativeSelect value={form.status} onChange={(event) => update("status", event.target.value as Batch["status"])}><option value="active">Active</option><option value="upcoming">Upcoming</option><option value="completed">Completed</option></NativeSelect></FormField>
              <div className="sm:col-span-2"><FormField label="Class days"><div className="flex flex-wrap gap-2">{weekdays.map((day) => <button type="button" key={day} onClick={() => toggleDay(day)} className={`rounded-lg border px-3 py-2 text-sm transition-colors ${form.days.includes(day) ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "bg-white text-slate-600 hover:bg-slate-50"}`}>{day}</button>)}</div></FormField></div>
            </div>
            <div className="flex justify-end gap-2 border-t pt-4"><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit">{editing ? "Save changes" : "Create batch"}</Button></div>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)} title="Delete batch?" description={`This will remove ${deleting?.name ?? "this batch"} and its schedule.`} onConfirm={() => { setBatches((items) => items.filter((item) => item.id !== deleting?.id)); toast.success("Batch deleted"); }} />
    </div>
  );
}