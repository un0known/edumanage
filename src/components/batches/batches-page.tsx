"use client";

import { useState } from "react";
import { CalendarDays, Clock3, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, DataTableShell, FormField, TableToolbar } from "@/components/shared/page";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Badge, Button, Card, CardContent, Input } from "@/components/ui";
import { NativeSelect } from "@/components/ui/select";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { useSessionUser } from "@/lib/session";
import { useBatches, type ApiBatch } from "@/lib/use-batches";
import { useCourses } from "@/lib/use-courses";
import { useUsers } from "@/lib/use-users";
import { formatDate } from "@/lib/utils";
import { BatchStudentsDialog } from "@/components/batches/batch-students-dialog";

type BatchStatus = "active" | "upcoming" | "completed";
type BatchForm = { name: string; courseId: string; teacherId: string; startDate: string; endDate: string; startTime: string; endTime: string; maxStudents: number; status: BatchStatus; days: string[] };

const emptyForm: BatchForm = { name: "", courseId: "", teacherId: "", startDate: "", endDate: "", startTime: "", endTime: "", maxStudents: 30, status: "upcoming", days: [] };
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Manage batch listing, filtering, creation, editing, deletion, and student enrollment access.
export function BatchesPage() {
  // Load the batches and supporting course/user data used by the page.
  const { batches, error, reload } = useBatches();
  const { courses } = useCourses();
  const { users } = useUsers();
  const isOwner = useSessionUser()?.role === "OWNER";
  const teachers = users?.filter((u) => u.role === "TEACHER") ?? [];

  // Track search, status, dialog, form, and delete state.
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | BatchStatus>("all");
  const [editing, setEditing] = useState<ApiBatch | null>(null);
  const [form, setForm] = useState<BatchForm>(emptyForm);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<ApiBatch | null>(null);
  const [saving, setSaving] = useState(false);
  const [studentsFor, setStudentsFor] = useState<ApiBatch | null>(null);

  // Filter batches by name/course and selected status.
  const all = batches ?? [];
  const filtered = all.filter((batch) => {
    const matchesSearch = [batch.name, batch.course.name].some((value) => value.toLowerCase().includes(search.toLowerCase()));
    return matchesSearch && (status === "all" || batch.status.toLowerCase() === status);
  });
  // Choose the loading, error, empty, or populated table message.
  const message = error ? `Could not load batches: ${error}` : !batches ? "Loading batches..." : filtered.length === 0 ? "No batches found." : null;

  // Open the create/edit dialog and preload existing batch values for editing.
  function openDialog(batch: ApiBatch | null) {
    setEditing(batch);
    setForm(batch ? {
      name: batch.name,
      courseId: batch.courseId,
      teacherId: batch.teacherId ?? "",
      startDate: batch.startDate.slice(0, 10),
      endDate: batch.endDate.slice(0, 10),
      startTime: batch.startTime,
      endTime: batch.endTime,
      maxStudents: batch.maxStudents,
      status: batch.status.toLowerCase() as BatchStatus,
      days: batch.days,
    } : emptyForm);
    setDialogOpen(true);
  }

  // Validate class days, then create or update the batch and refresh the list.
  async function saveBatch(event: React.FormEvent) {
    event.preventDefault();
    if (form.days.length === 0) {
      toast.error("Select at least one class day");
      return;
    }
    setSaving(true);
    const body = JSON.stringify({
      name: form.name,
      courseId: form.courseId,
      teacherId: form.teacherId || null,
      startDate: form.startDate,
      endDate: form.endDate,
      startTime: form.startTime,
      endTime: form.endTime,
      maxStudents: Number(form.maxStudents),
      days: form.days,
      status: form.status.toUpperCase(),
    });
    try {
      await api(editing ? `/batches/${editing.id}` : "/batches", { method: editing ? "PATCH" : "POST", body });
      toast.success(editing ? "Batch updated" : "Batch created");
      setDialogOpen(false);
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save batch");
    } finally {
      setSaving(false);
    }
  }

  // Delete the selected batch after confirmation.
  async function removeBatch() {
    if (!deleting) return;
    try {
      await api(`/batches/${deleting.id}`, { method: "DELETE" });
      toast.success("Batch deleted");
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete batch");
    }
  }

  // Update a single typed field in the batch form.
  function update<K extends keyof BatchForm>(key: K, value: BatchForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  // Toggle a weekday in the batch schedule.
  function toggleDay(day: string) {
    setForm((current) => ({ ...current, days: current.days.includes(day) ? current.days.filter((item) => item !== day) : [...current.days, day] }));
  }

  return (
    <div>
      {/* Display summary counts and expose the create action only to owners. */}
      <PageHeader title="Batches" description={batches ? `${all.filter((b) => b.status === "ACTIVE").length} active batches · ${all.reduce((total, b) => total + b._count.students, 0)} enrolled students` : "Your institute's batches"} action={isOwner ? <Button onClick={() => openDialog(null)}><Plus className="h-4 w-4" />Create batch</Button> : undefined} />
      <Card>
        <CardContent className="space-y-4 p-5">
          {/* Filter batches by search text and status. */}
          <TableToolbar search={search} onSearch={setSearch} placeholder="Search batches...">
            <NativeSelect value={status} onChange={(event) => setStatus(event.target.value as "all" | BatchStatus)} className="w-36"><option value="all">All statuses</option><option value="active">Active</option><option value="upcoming">Upcoming</option><option value="completed">Completed</option></NativeSelect>
          </TableToolbar>
          <DataTableShell>
            {/* Render schedule, capacity, status, and owner-only edit/delete actions. */}
            <table className="w-full min-w-[1000px] text-sm">
              <thead><tr className="border-y bg-slate-50/70 text-left text-xs font-medium uppercase tracking-wide text-slate-500"><th className="px-4 py-3">Batch</th><th className="px-4 py-3">Schedule</th><th className="px-4 py-3">Duration</th><th className="px-4 py-3">Teacher</th><th className="px-4 py-3">Capacity</th><th className="px-4 py-3">Status</th>{isOwner && <th className="px-4 py-3 text-right">Actions</th>}</tr></thead>
              <tbody className="divide-y">
                {filtered.map((batch) => {
                  const enrolled = batch._count.students;
                  const percentage = Math.round((enrolled / batch.maxStudents) * 100);
                  const state = batch.status.toLowerCase();
                  return <tr key={batch.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5"><p className="font-medium">{batch.name}</p><p className="text-xs text-muted-foreground">{batch.course.name}</p></td>
                    <td className="px-4 py-3.5"><p className="flex items-center gap-1.5 text-slate-600"><Clock3 className="h-3.5 w-3.5" />{batch.startTime}–{batch.endTime}</p><p className="mt-1 text-xs text-muted-foreground">{batch.days.join(", ")}</p></td>
                    <td className="px-4 py-3.5"><p className="flex items-center gap-1.5 text-slate-600"><CalendarDays className="h-3.5 w-3.5" />{formatDate(batch.startDate)}</p><p className="mt-1 text-xs text-muted-foreground">to {formatDate(batch.endDate)}</p></td>
                    <td className="px-4 py-3.5 text-slate-600">{batch.teacher?.name ?? "—"}</td>
                    {/* Show capacity usage and open the student-management dialog when selected. */}
                    <td className="px-4 py-3.5"><button type="button" onClick={() => setStudentsFor(batch)} title="View students" className="block text-left"><div className="w-32"><div className="mb-1 flex justify-between text-xs"><span>{enrolled}/{batch.maxStudents}</span><span className="text-muted-foreground">{percentage}%</span></div><div className="h-1.5 rounded-full bg-slate-100"><div className={`h-1.5 rounded-full ${percentage > 90 ? "bg-rose-500" : "bg-indigo-500"}`} style={{ width: `${Math.min(percentage, 100)}%` }} /></div></div><span className="mt-1 block text-xs text-indigo-600">View students</span></button></td>


                    <td className="px-4 py-3.5"><Badge variant={state === "active" ? "success" : state === "upcoming" ? "warning" : "secondary"}>{state}</Badge></td>
                    {isOwner && <td className="px-4 py-3.5"><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDialog(batch)} aria-label={`Edit ${batch.name}`}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" className="h-8 w-8 text-rose-600 hover:bg-rose-50" onClick={() => setDeleting(batch)} aria-label={`Delete ${batch.name}`}><Trash2 className="h-4 w-4" /></Button></div></td>}
                  </tr>;
                })}
              </tbody>
            </table>
            {message && <div className="py-12 text-center text-sm text-muted-foreground">{message}</div>}
          </DataTableShell>
        </CardContent>
      </Card>
      {/* Create or edit batch details through a validated form. */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent title={editing ? "Edit batch" : "Create new batch"} description="Set the batch schedule, faculty, and student capacity." className="max-w-2xl">
          <form onSubmit={saveBatch} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Batch name" required><Input value={form.name} onChange={(event) => update("name", event.target.value)} required /></FormField>
              <FormField label="Course" required><NativeSelect value={form.courseId} onChange={(event) => update("courseId", event.target.value)} required><option value="">Select course</option>{(courses ?? []).map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}</NativeSelect></FormField>
              <FormField label="Class teacher" required><NativeSelect value={form.teacherId} onChange={(event) => update("teacherId", event.target.value)} required><option value="">Select teacher</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name}</option>)}</NativeSelect></FormField>
              <FormField label="Maximum students"><Input type="number" min="1" value={form.maxStudents} onChange={(event) => update("maxStudents", Number(event.target.value))} required /></FormField>
              <FormField label="Start date" required><Input type="date" value={form.startDate} onChange={(event) => update("startDate", event.target.value)} required /></FormField>
              <FormField label="End date" required><Input type="date" value={form.endDate} onChange={(event) => update("endDate", event.target.value)} required /></FormField>
              <FormField label="Start time" required><Input type="time" value={form.startTime} onChange={(event) => update("startTime", event.target.value)} required /></FormField>
              <FormField label="End time" required><Input type="time" value={form.endTime} onChange={(event) => update("endTime", event.target.value)} required /></FormField>
              <FormField label="Status"><NativeSelect value={form.status} onChange={(event) => update("status", event.target.value as BatchStatus)}><option value="active">Active</option><option value="upcoming">Upcoming</option><option value="completed">Completed</option></NativeSelect></FormField>
              <div className="sm:col-span-2"><FormField label="Class days"><div className="flex flex-wrap gap-2">{weekdays.map((day) => <button type="button" key={day} onClick={() => toggleDay(day)} className={`rounded-lg border px-3 py-2 text-sm transition-colors ${form.days.includes(day) ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "bg-white text-slate-600 hover:bg-slate-50"}`}>{day}</button>)}</div></FormField></div>
            </div>
            <div className="flex justify-end gap-2 border-t pt-4"><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Create batch"}</Button></div>
          </form>
        </DialogContent>
      </Dialog>
      {studentsFor && <BatchStudentsDialog key={studentsFor.id} batch={studentsFor} canEdit={isOwner} onClose={() => setStudentsFor(null)} onChanged={reload} />}
      <ConfirmDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)} title="Delete batch?" description={`This will remove ${deleting?.name ?? "this batch"} and its schedule.`} onConfirm={removeBatch} />
    </div>
  );
}