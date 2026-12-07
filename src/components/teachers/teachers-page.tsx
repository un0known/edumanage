"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, DataTableShell, FormField, TableToolbar } from "@/components/shared/page";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Avatar, Badge, Button, Card, CardContent, Input } from "@/components/ui";
import { NativeSelect } from "@/components/ui/select";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { batches, teachers as initialTeachers } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Status, Teacher } from "@/types";

type TeacherForm = Omit<Teacher, "id" | "teacherId" | "subjects" | "assignedBatches"> & { subjects: string; assignedBatches: string };

const emptyForm: TeacherForm = {
  name: "",
  email: "",
  phone: "",
  qualification: "",
  experience: 0,
  salary: 0,
  joiningDate: "",
  status: "active",
  subjects: "",
  assignedBatches: "",
};

export function TeachersPage() {
  const [teachers, setTeachers] = useState(initialTeachers);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | Status>("all");
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [form, setForm] = useState<TeacherForm>(emptyForm);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<Teacher | null>(null);

  const filtered = useMemo(() => teachers.filter((teacher) => {
    const matchesSearch = [teacher.name, teacher.email, teacher.teacherId].some((value) => value.toLowerCase().includes(search.toLowerCase()));
    return matchesSearch && (status === "all" || teacher.status === status);
  }), [teachers, search, status]);

  function openDialog(teacher?: Teacher) {
    setEditing(teacher ?? null);
    setForm(teacher ? { ...teacher, subjects: teacher.subjects.join(", "), assignedBatches: teacher.assignedBatches.join(", ") } : emptyForm);
    setDialogOpen(true);
  }

  function saveTeacher(event: React.FormEvent) {
    event.preventDefault();
    if (!form.name || !form.email || !form.phone) return;
    const value: Teacher = {
      ...form,
      id: editing?.id ?? `teacher-${crypto.randomUUID()}`,
      teacherId: editing?.teacherId ?? `TCH${String(teachers.length + 1).padStart(3, "0")}`,
      subjects: form.subjects.split(",").map((item) => item.trim()).filter(Boolean),
      assignedBatches: form.assignedBatches.split(",").map((item) => item.trim()).filter(Boolean),
      experience: Number(form.experience),
      salary: Number(form.salary),
    };
    setTeachers((items) => editing ? items.map((item) => item.id === editing.id ? value : item) : [value, ...items]);
    toast.success(editing ? "Teacher updated" : "Teacher added");
    setDialogOpen(false);
  }

  function update<K extends keyof TeacherForm>(key: K, value: TeacherForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <div>
      <PageHeader title="Teachers" description={`${teachers.length} teachers across ${batches.length} batches`} action={<Button onClick={() => openDialog()}><Plus className="h-4 w-4" />Add teacher</Button>} />
      <Card>
        <CardContent className="space-y-4 p-5">
          <TableToolbar search={search} onSearch={setSearch} placeholder="Search teachers...">
            <NativeSelect value={status} onChange={(event) => setStatus(event.target.value as "all" | Status)} className="w-36"><option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></NativeSelect>
          </TableToolbar>
          <DataTableShell>
            <table className="w-full min-w-[950px] text-sm">
              <thead><tr className="border-y bg-slate-50/70 text-left text-xs font-medium uppercase tracking-wide text-slate-500"><th className="px-4 py-3">Teacher</th><th className="px-4 py-3">Contact</th><th className="px-4 py-3">Subjects</th><th className="px-4 py-3">Experience</th><th className="px-4 py-3">Salary</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
              <tbody className="divide-y">
                {filtered.map((teacher) => <tr key={teacher.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5"><div className="flex items-center gap-3"><Avatar name={teacher.name} className="h-8 w-8" /><div><p className="font-medium">{teacher.name}</p><p className="text-xs text-muted-foreground">{teacher.teacherId} · {teacher.qualification}</p></div></div></td>
                  <td className="px-4 py-3.5"><p className="text-slate-600">{teacher.email}</p><p className="text-xs text-muted-foreground">{teacher.phone}</p></td>
                  <td className="px-4 py-3.5"><div className="flex max-w-44 flex-wrap gap-1">{teacher.subjects.map((subject) => <Badge key={subject} variant="secondary">{subject}</Badge>)}</div></td>
                  <td className="px-4 py-3.5 text-slate-600">{teacher.experience} years</td>
                  <td className="px-4 py-3.5 font-medium">{formatCurrency(teacher.salary)}</td>
                  <td className="px-4 py-3.5 text-slate-600">{formatDate(teacher.joiningDate)}</td>
                  <td className="px-4 py-3.5"><Badge variant={teacher.status === "active" ? "success" : "secondary"}>{teacher.status}</Badge></td>
                  <td className="px-4 py-3.5"><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDialog(teacher)} aria-label={`Edit ${teacher.name}`}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" className="h-8 w-8 text-rose-600 hover:bg-rose-50" onClick={() => setDeleting(teacher)} aria-label={`Delete ${teacher.name}`}><Trash2 className="h-4 w-4" /></Button></div></td>
                </tr>)}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="flex flex-col items-center py-12 text-center"><Search className="mb-2 h-6 w-6 text-slate-400" /><p className="text-sm text-muted-foreground">No teachers match your filters.</p></div>}
          </DataTableShell>
        </CardContent>
      </Card>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent title={editing ? "Edit teacher" : "Add new teacher"} description="Manage teacher profile and assignment details." className="max-w-2xl">
          <form onSubmit={saveTeacher} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Full name" required><Input value={form.name} onChange={(event) => update("name", event.target.value)} required /></FormField>
              <FormField label="Email" required><Input type="email" value={form.email} onChange={(event) => update("email", event.target.value)} required /></FormField>
              <FormField label="Phone" required><Input value={form.phone} onChange={(event) => update("phone", event.target.value)} required /></FormField>
              <FormField label="Qualification" required><Input value={form.qualification} onChange={(event) => update("qualification", event.target.value)} required /></FormField>
              <FormField label="Subjects" required><Input value={form.subjects} onChange={(event) => update("subjects", event.target.value)} placeholder="Physics, Mathematics" required /></FormField>
              <FormField label="Assigned batch IDs"><Input value={form.assignedBatches} onChange={(event) => update("assignedBatches", event.target.value)} placeholder="batch-1, batch-2" /></FormField>
              <FormField label="Experience (years)"><Input type="number" min="0" value={form.experience} onChange={(event) => update("experience", Number(event.target.value))} /></FormField>
              <FormField label="Monthly salary"><Input type="number" min="0" value={form.salary} onChange={(event) => update("salary", Number(event.target.value))} /></FormField>
              <FormField label="Joining date"><Input type="date" value={form.joiningDate} onChange={(event) => update("joiningDate", event.target.value)} /></FormField>
              <FormField label="Status"><NativeSelect value={form.status} onChange={(event) => update("status", event.target.value as Status)}><option value="active">Active</option><option value="inactive">Inactive</option></NativeSelect></FormField>
            </div>
            <div className="flex justify-end gap-2 border-t pt-4"><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit">{editing ? "Save changes" : "Add teacher"}</Button></div>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)} title="Remove teacher?" description={`This will remove ${deleting?.name ?? "this teacher"} from your institute.`} onConfirm={() => { setTeachers((items) => items.filter((item) => item.id !== deleting?.id)); toast.success("Teacher removed"); }} />
    </div>
  );
}