"use client";

import { useMemo, useState } from "react";
import { BookOpen, Clock3, Pencil, Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, FormField, TableToolbar } from "@/components/shared/page";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Badge, Button, Card, CardContent, Input, Textarea } from "@/components/ui";
import { NativeSelect } from "@/components/ui/select";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { batches, courses as initialCourses, teachers } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";
import type { Course, Status } from "@/types";

type CourseForm = Omit<Course, "id" | "teacherIds" | "studentsCount"> & { teacherIds: string[] };

const emptyForm: CourseForm = { name: "", code: "", duration: "", fees: 0, description: "", status: "active", color: "indigo", teacherIds: [] };
const colorClasses: Record<string, string> = {
  indigo: "bg-indigo-50 text-indigo-600",
  emerald: "bg-emerald-50 text-emerald-600",
  violet: "bg-violet-50 text-violet-600",
  amber: "bg-amber-50 text-amber-600",
  rose: "bg-rose-50 text-rose-600",
};

export function CoursesPage() {
  const [courses, setCourses] = useState(initialCourses);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | Status>("all");
  const [editing, setEditing] = useState<Course | null>(null);
  const [form, setForm] = useState<CourseForm>(emptyForm);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<Course | null>(null);

  const filtered = useMemo(() => courses.filter((course) => {
    const matchesSearch = [course.name, course.code, course.description].some((value) => value.toLowerCase().includes(search.toLowerCase()));
    return matchesSearch && (status === "all" || course.status === status);
  }), [courses, search, status]);

  function openDialog(course?: Course) {
    setEditing(course ?? null);
    setForm(course ? { ...course, teacherIds: course.teacherIds } : emptyForm);
    setDialogOpen(true);
  }

  function saveCourse(event: React.FormEvent) {
    event.preventDefault();
    const value: Course = { ...form, id: editing?.id ?? `course-${crypto.randomUUID()}`, studentsCount: editing?.studentsCount ?? 0, fees: Number(form.fees) };
    setCourses((items) => editing ? items.map((item) => item.id === editing.id ? value : item) : [value, ...items]);
    toast.success(editing ? "Course updated" : "Course created");
    setDialogOpen(false);
  }

  function update<K extends keyof CourseForm>(key: K, value: CourseForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function toggleTeacher(id: string) {
    setForm((current) => ({ ...current, teacherIds: current.teacherIds.includes(id) ? current.teacherIds.filter((item) => item !== id) : [...current.teacherIds, id] }));
  }

  return (
    <div>
      <PageHeader title="Courses" description="Manage programs, fee structures, and assigned faculty" action={<Button onClick={() => openDialog()}><Plus className="h-4 w-4" />Add course</Button>} />
      <Card className="mb-5"><CardContent className="p-5"><TableToolbar search={search} onSearch={setSearch} placeholder="Search courses..."><NativeSelect value={status} onChange={(event) => setStatus(event.target.value as "all" | Status)} className="w-36"><option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></NativeSelect></TableToolbar></CardContent></Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((course) => <Card key={course.id} className="flex flex-col">
          <CardContent className="flex flex-1 flex-col p-5">
            <div className="flex items-start justify-between">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${colorClasses[course.color] ?? colorClasses.indigo}`}><BookOpen className="h-5 w-5" /></div>
              <Badge variant={course.status === "active" ? "success" : "secondary"}>{course.status}</Badge>
            </div>
            <div className="mt-4"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{course.code}</p><h2 className="mt-1 text-lg font-semibold">{course.name}</h2><p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{course.description}</p></div>
            <div className="mt-4 grid grid-cols-2 gap-3 border-y py-4 text-sm">
              <div className="flex items-center gap-2 text-slate-600"><Clock3 className="h-4 w-4 text-slate-400" />{course.duration}</div>
              <div className="flex items-center gap-2 text-slate-600"><Users className="h-4 w-4 text-slate-400" />{course.studentsCount} students</div>
              <div className="col-span-2 font-semibold">{formatCurrency(course.fees)} <span className="text-xs font-normal text-muted-foreground">total fee</span></div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex -space-x-2">{course.teacherIds.slice(0, 3).map((id) => { const teacher = teachers.find((item) => item.id === id); return teacher ? <div key={id} title={teacher.name} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-indigo-100 text-[10px] font-semibold text-indigo-700">{teacher.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div> : null; })}</div>
              <div className="flex gap-1"><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDialog(course)} aria-label={`Edit ${course.name}`}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" className="h-8 w-8 text-rose-600 hover:bg-rose-50" onClick={() => setDeleting(course)} aria-label={`Delete ${course.name}`}><Trash2 className="h-4 w-4" /></Button></div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">{batches.filter((batch) => batch.courseId === course.id).length} batches associated</p>
          </CardContent>
        </Card>)}
      </div>
      {filtered.length === 0 && <Card><CardContent className="py-12 text-center text-sm text-muted-foreground">No courses match your search.</CardContent></Card>}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent title={editing ? "Edit course" : "Create new course"} description="Define the course structure, fee, and assigned teachers." className="max-w-2xl">
          <form onSubmit={saveCourse} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Course name" required><Input value={form.name} onChange={(event) => update("name", event.target.value)} required /></FormField>
              <FormField label="Course code" required><Input value={form.code} onChange={(event) => update("code", event.target.value)} required /></FormField>
              <FormField label="Duration" required><Input value={form.duration} onChange={(event) => update("duration", event.target.value)} placeholder="12 months" required /></FormField>
              <FormField label="Total fee" required><Input type="number" min="0" value={form.fees} onChange={(event) => update("fees", Number(event.target.value))} required /></FormField>
              <FormField label="Status"><NativeSelect value={form.status} onChange={(event) => update("status", event.target.value as Status)}><option value="active">Active</option><option value="inactive">Inactive</option></NativeSelect></FormField>
              <FormField label="Accent color"><NativeSelect value={form.color} onChange={(event) => update("color", event.target.value)}>{Object.keys(colorClasses).map((color) => <option key={color} value={color}>{color}</option>)}</NativeSelect></FormField>
              <div className="sm:col-span-2"><FormField label="Description" required><Textarea value={form.description} onChange={(event) => update("description", event.target.value)} rows={3} required /></FormField></div>
              <div className="sm:col-span-2"><FormField label="Assigned teachers"><div className="grid gap-2 rounded-lg border p-3 sm:grid-cols-2">{teachers.map((teacher) => <label key={teacher.id} className="flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={form.teacherIds.includes(teacher.id)} onChange={() => toggleTeacher(teacher.id)} className="h-4 w-4 rounded border-slate-300 text-indigo-600" />{teacher.name}</label>)}</div></FormField></div>
            </div>
            <div className="flex justify-end gap-2 border-t pt-4"><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit">{editing ? "Save changes" : "Create course"}</Button></div>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)} title="Delete course?" description={`This will remove ${deleting?.name ?? "this course"} and its configuration.`} onConfirm={() => { setCourses((items) => items.filter((item) => item.id !== deleting?.id)); toast.success("Course deleted"); }} />
    </div>
  );
}