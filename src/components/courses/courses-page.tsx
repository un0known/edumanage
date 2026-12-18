"use client";

import { useState } from "react";
import { BookOpen, Clock3, Pencil, Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, FormField, TableToolbar } from "@/components/shared/page";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Badge, Button, Card, CardContent, Input, Textarea } from "@/components/ui";
import { NativeSelect } from "@/components/ui/select";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { useSessionUser } from "@/lib/session";
import { useCourses, type ApiCourse } from "@/lib/use-courses";
import { formatCurrency } from "@/lib/utils";

const colorHex: Record<string, string> = {
  indigo: "#4f46e5",
  emerald: "#10b981",
  violet: "#8b5cf6",
  amber: "#f59e0b",
  rose: "#f43f5e",
};
const colorClasses: Record<string, string> = {
  indigo: "bg-indigo-50 text-indigo-600",
  emerald: "bg-emerald-50 text-emerald-600",
  violet: "bg-violet-50 text-violet-600",
  amber: "bg-amber-50 text-amber-600",
  rose: "bg-rose-50 text-rose-600",
};
const colorName = (hex: string) => Object.keys(colorHex).find((name) => colorHex[name] === hex.toLowerCase()) ?? "indigo";

type CourseForm = { name: string; code: string; duration: string; fees: number; description: string; status: "active" | "inactive"; color: string };
const emptyForm: CourseForm = { name: "", code: "", duration: "", fees: 0, description: "", status: "active", color: "indigo" };

export function CoursesPage() {
  const { courses, error, reload } = useCourses();
  const isOwner = useSessionUser()?.role === "OWNER";
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
  const [editing, setEditing] = useState<ApiCourse | null>(null);
  const [form, setForm] = useState<CourseForm>(emptyForm);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<ApiCourse | null>(null);
  const [saving, setSaving] = useState(false);

  const filtered = (courses ?? []).filter((course) => {
    const matchesSearch = [course.name, course.code, course.description].some((value) => value.toLowerCase().includes(search.toLowerCase()));
    return matchesSearch && (status === "all" || course.status.toLowerCase() === status);
  });
  const message = error ? `Could not load courses: ${error}` : !courses ? "Loading courses..." : filtered.length === 0 ? "No courses found." : null;

  function openDialog(course: ApiCourse | null) {
    setEditing(course);
    setForm(course ? { name: course.name, code: course.code, duration: course.duration, fees: course.fees, description: course.description, status: course.status.toLowerCase() as "active" | "inactive", color: colorName(course.color) } : emptyForm);
    setDialogOpen(true);
  }

  async function saveCourse(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    const body = JSON.stringify({
      name: form.name,
      code: form.code,
      duration: form.duration,
      fees: Number(form.fees),
      description: form.description,
      status: form.status.toUpperCase(),
      color: colorHex[form.color],
    });
    try {
      await api(editing ? `/courses/${editing.id}` : "/courses", { method: editing ? "PATCH" : "POST", body });
      toast.success(editing ? "Course updated" : "Course created");
      setDialogOpen(false);
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save course");
    } finally {
      setSaving(false);
    }
  }

  async function removeCourse() {
    if (!deleting) return;
    try {
      await api(`/courses/${deleting.id}`, { method: "DELETE" });
      toast.success("Course deleted");
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete course");
    }
  }

  function update<K extends keyof CourseForm>(key: K, value: CourseForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <div>
      <PageHeader title="Courses" description="Manage programs and fee structures" action={isOwner ? <Button onClick={() => openDialog(null)}><Plus className="h-4 w-4" />Add course</Button> : undefined} />
      <Card className="mb-5"><CardContent className="p-5"><TableToolbar search={search} onSearch={setSearch} placeholder="Search courses..."><NativeSelect value={status} onChange={(event) => setStatus(event.target.value as "all" | "active" | "inactive")} className="w-36"><option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></NativeSelect></TableToolbar></CardContent></Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((course) => <Card key={course.id} className="flex flex-col">
          <CardContent className="flex flex-1 flex-col p-5">
            {/* Top row: coloured icon and status badge */}
            <div className="flex items-start justify-between">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${colorClasses[colorName(course.color)]}`}><BookOpen className="h-5 w-5" /></div>
              <Badge variant={course.status === "ACTIVE" ? "success" : "secondary"}>{course.status.toLowerCase()}</Badge>
            </div>

            {/* Course code, name and description */}
            <div className="mt-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{course.code}</p>
              <h2 className="mt-1 text-lg font-semibold">{course.name}</h2>
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{course.description}</p>
            </div>

            {/* Duration, real student count and fee */}
            <div className="mt-4 grid grid-cols-2 gap-3 border-y py-4 text-sm">
              <div className="flex items-center gap-2 text-slate-600"><Clock3 className="h-4 w-4 text-slate-400" />{course.duration}</div>
              <div className="flex items-center gap-2 text-slate-600"><Users className="h-4 w-4 text-slate-400" />{course.studentCount} students</div>
              <div className="col-span-2 font-semibold">{formatCurrency(course.fees)} <span className="text-xs font-normal text-muted-foreground">total fee</span></div>
            </div>

            {/* Teacher initials (up to 3) on the left, owner buttons on the right */}
            <div className="mt-4 flex items-center justify-between">
              <div className="flex -space-x-2">
                {course.teachers.slice(0, 3).map((teacher) => (
                  <div key={teacher.id} title={teacher.name} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-indigo-100 text-[10px] font-semibold text-indigo-700">
                    {teacher.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                  </div>
                ))}
              </div>
              {isOwner && (
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDialog(course)} aria-label={`Edit ${course.name}`}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-rose-600 hover:bg-rose-50" onClick={() => setDeleting(course)} aria-label={`Delete ${course.name}`}><Trash2 className="h-4 w-4" /></Button>
                </div>
              )}
            </div>

            {/* Real number of batches that belong to this course */}
            <p className="mt-3 text-xs text-muted-foreground">{course.batchCount} batches associated</p>
          </CardContent>
        </Card>)}
      </div>
      {message && <Card><CardContent className="py-12 text-center text-sm text-muted-foreground">{message}</CardContent></Card>}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent title={editing ? "Edit course" : "Create new course"} description="Define the course structure and fee." className="max-w-2xl">
          <form onSubmit={saveCourse} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Course name" required><Input value={form.name} onChange={(event) => update("name", event.target.value)} required /></FormField>
              <FormField label="Course code" required><Input value={form.code} onChange={(event) => update("code", event.target.value)} required /></FormField>
              <FormField label="Duration" required><Input value={form.duration} onChange={(event) => update("duration", event.target.value)} placeholder="12 months" required /></FormField>
              <FormField label="Total fee" required><Input type="number" min="0" value={form.fees} onChange={(event) => update("fees", Number(event.target.value))} required /></FormField>
              <FormField label="Status"><NativeSelect value={form.status} onChange={(event) => update("status", event.target.value as "active" | "inactive")}><option value="active">Active</option><option value="inactive">Inactive</option></NativeSelect></FormField>
              <FormField label="Accent color"><NativeSelect value={form.color} onChange={(event) => update("color", event.target.value)}>{Object.keys(colorHex).map((color) => <option key={color} value={color}>{color}</option>)}</NativeSelect></FormField>
              <div className="sm:col-span-2"><FormField label="Description"><Textarea value={form.description} onChange={(event) => update("description", event.target.value)} rows={3} /></FormField></div>
            </div>
            <div className="flex justify-end gap-2 border-t pt-4"><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Create course"}</Button></div>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)} title="Delete course?" description={`This will remove ${deleting?.name ?? "this course"}.`} onConfirm={removeCourse} />
    </div>
  );
}