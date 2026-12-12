"use client";

import { useState } from "react";
import { Pencil, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, TableToolbar, DataTableShell, FormField } from "@/components/shared/page";
import { Button, Card, CardContent, Avatar, Input } from "@/components/ui";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { api } from "@/lib/api";
import { useSessionUser } from "@/lib/session";
import { useUsers, type AppUser } from "@/lib/use-users";
import { PasswordInput } from "@/components/shared/password-input";

const PAGE_SIZE = 8;
const emptyForm = { name: "", email: "", password: "" };

export function StudentTable() {
  const { users, error, reload } = useUsers();
  const isOwner = useSessionUser()?.role === "OWNER";
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AppUser | null>(null);
  const [deleting, setDeleting] = useState<AppUser | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const students = users?.filter((u) => u.role === "STUDENT") ?? [];
  const filtered = students.filter((s) =>
    [s.name, s.email].some((v) => v.toLowerCase().includes(search.toLowerCase()))
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStudents = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const message = error ? `Could not load students: ${error}` : !users ? "Loading students..." : filtered.length === 0 ? "No students found." : null;

  function openForm(student: AppUser | null) {
    setEditing(student);
    setForm(student ? { name: student.name, email: student.email, password: "" } : emptyForm);
    setOpen(true);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api(`/users/${editing.id}`, { method: "PATCH", body: JSON.stringify({ name: form.name, email: form.email }) });
      } else {
        await api("/users", { method: "POST", body: JSON.stringify({ ...form, role: "STUDENT" }) });
      }
      toast.success(editing ? "Student updated" : "Student added");
      setOpen(false);
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save student");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!deleting) return;
    try {
      await api(`/users/${deleting.id}`, { method: "DELETE" });
      toast.success("Student deleted");
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete student");
    }
  }

  return (
    <div>
      <PageHeader
        title="Students"
        description={users ? `${students.length} student(s) in your institute` : "Your institute's students"}
        action={isOwner ? <Button onClick={() => openForm(null)}><UserPlus className="h-4 w-4" />Add student</Button> : undefined}
      />
      <Card>
        <CardContent className="space-y-4 p-5">
          <TableToolbar search={search} onSearch={(value) => { setSearch(value); setPage(1); }} placeholder="Search students...">{null}</TableToolbar>
          <DataTableShell>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-y bg-slate-50/70 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Joined</th>
                  {isOwner && <th className="px-4 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y">
                {pageStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={student.name} className="h-8 w-8" />
                        <p className="font-medium">{student.name}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{student.email}</td>
                    <td className="px-4 py-3.5 text-slate-600">{new Date(student.createdAt).toLocaleDateString("en-IN")}</td>
                    {isOwner && (
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openForm(student)} aria-label={`Edit ${student.name}`}><Pencil className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-rose-600 hover:bg-rose-50" onClick={() => setDeleting(student)} aria-label={`Delete ${student.name}`}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {message && <p className="py-12 text-center text-sm text-muted-foreground">{message}</p>}
          </DataTableShell>
          <div className="flex items-center justify-end gap-2 border-t pt-4">
            <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</Button>
            <span className="text-sm text-muted-foreground">Page {currentPage} of {totalPages}</span>
            <Button variant="outline" size="sm" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}>Next</Button>
          </div>
        </CardContent>
      </Card>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title={editing ? "Edit student" : "Add new student"} description={editing ? "Change their name or email." : "They will log in with this email and password."}>
          <form onSubmit={save} className="space-y-4">
            <FormField label="Full name" required><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></FormField>
            <FormField label="Email" required><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></FormField>
            {!editing && <FormField label="Password" required><PasswordInput type="password" autoComplete="new-password" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></FormField>}
            <div className="flex justify-end"><Button type="submit" disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Add student"}</Button></div>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog open={!!deleting} onOpenChange={(isOpen) => !isOpen && setDeleting(null)} title="Delete student?" description={`This will permanently remove ${deleting?.name ?? "this student"}.`} onConfirm={remove} />
    </div>
  );
}