"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, DataTableShell, TableToolbar, FormField } from "@/components/shared/page";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Avatar, Button, Card, CardContent, Input } from "@/components/ui";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { useSessionUser } from "@/lib/session";
import { useUsers, type AppUser } from "@/lib/use-users";
import { PasswordInput } from "@/components/shared/password-input";

const emptyForm = { name: "", email: "", password: "" };

export function TeachersPage() {
  const { users, error, reload } = useUsers();
  const isOwner = useSessionUser()?.role === "OWNER";
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AppUser | null>(null);
  const [deleting, setDeleting] = useState<AppUser | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const teachers = users?.filter((u) => u.role === "TEACHER") ?? [];
  const filtered = teachers.filter((t) =>
    [t.name, t.email].some((v) => v.toLowerCase().includes(search.toLowerCase()))
  );
  const message = error ? `Could not load teachers: ${error}` : !users ? "Loading teachers..." : filtered.length === 0 ? "No teachers found." : null;

  function openForm(teacher: AppUser | null) {
    setEditing(teacher);
    setForm(teacher ? { name: teacher.name, email: teacher.email, password: "" } : emptyForm);
    setOpen(true);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api(`/users/${editing.id}`, { method: "PATCH", body: JSON.stringify({ name: form.name, email: form.email }) });
      } else {
        await api("/users", { method: "POST", body: JSON.stringify({ ...form, role: "TEACHER" }) });
      }
      toast.success(editing ? "Teacher updated" : "Teacher added");
      setOpen(false);
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save teacher");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!deleting) return;
    try {
      await api(`/users/${deleting.id}`, { method: "DELETE" });
      toast.success("Teacher removed");
      reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not remove teacher");
    }
  }

  return (
    <div>
      <PageHeader
        title="Teachers"
        description={users ? `${teachers.length} teacher(s) in your institute` : "Your institute's teachers"}
        action={isOwner ? <Button onClick={() => openForm(null)}><Plus className="h-4 w-4" />Add teacher</Button> : undefined}
      />
      <Card>
        <CardContent className="space-y-4 p-5">
          <TableToolbar search={search} onSearch={setSearch} placeholder="Search teachers...">{null}</TableToolbar>
          <DataTableShell>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-y bg-slate-50/70 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3">Teacher</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Joined</th>
                  {isOwner && <th className="px-4 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((teacher) => (
                  <tr key={teacher.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={teacher.name} className="h-8 w-8" />
                        <p className="font-medium">{teacher.name}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{teacher.email}</td>
                    <td className="px-4 py-3.5 text-slate-600">{new Date(teacher.createdAt).toLocaleDateString("en-IN")}</td>
                    {isOwner && (
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openForm(teacher)} aria-label={`Edit ${teacher.name}`}><Pencil className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-rose-600 hover:bg-rose-50" onClick={() => setDeleting(teacher)} aria-label={`Delete ${teacher.name}`}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {message && <p className="py-12 text-center text-sm text-muted-foreground">{message}</p>}
          </DataTableShell>
        </CardContent>
      </Card>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title={editing ? "Edit teacher" : "Add new teacher"} description={editing ? "Change their name or email." : "They will log in with this email and password."}>
          <form onSubmit={save} className="space-y-4">
            <FormField label="Full name" required><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></FormField>
            <FormField label="Email" required><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></FormField>
            {!editing && <FormField label="Password" required><PasswordInput type="password" autoComplete="new-password" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></FormField>}
            <div className="flex justify-end"><Button type="submit" disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Add teacher"}</Button></div>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog open={!!deleting} onOpenChange={(isOpen) => !isOpen && setDeleting(null)} title="Remove teacher?" description={`This will permanently remove ${deleting?.name ?? "this teacher"}.`} onConfirm={remove} />
    </div>
  );
}