"use client";

import { useCallback, useEffect, useState } from "react";
import { Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Avatar, Button } from "@/components/ui";
import { NativeSelect } from "@/components/ui/select";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { api } from "@/lib/api";
import type { ApiBatch } from "@/lib/use-batches";
import { useUsers } from "@/lib/use-users";

type Member = { id: string; name: string; email: string };

export function BatchStudentsDialog({ batch, canEdit, onClose, onChanged }: { batch: ApiBatch; canEdit: boolean; onClose: () => void; onChanged: () => void }) {
  const { users } = useUsers();
  const [members, setMembers] = useState<Member[] | null>(null);
  const [pick, setPick] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setMembers(await api<Member[]>(`/batches/${batch.id}/students`));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not load students");
    }
  }, [batch.id]);

  useEffect(() => {
    load();
  }, [load]);

  const available = (users ?? []).filter((u) => u.role === "STUDENT" && !(members ?? []).some((m) => m.id === u.id));

  async function add() {
    if (!pick) return;
    setBusy(true);
    try {
      await api(`/batches/${batch.id}/students`, { method: "POST", body: JSON.stringify({ studentIds: [pick] }) });
      toast.success("Student added");
      setPick("");
      await load();
      onChanged();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not add student");
    } finally {
      setBusy(false);
    }
  }

  async function remove(studentId: string) {
    try {
      await api(`/batches/${batch.id}/students/${studentId}`, { method: "DELETE" });
      toast.success("Student removed");
      await load();
      onChanged();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not remove student");
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent title={`${batch.name} — students`} description={`${members?.length ?? 0} of ${batch.maxStudents} seats used`}>
        <div className="space-y-4">
          {canEdit && (
            <div className="flex gap-2">
              <NativeSelect value={pick} onChange={(event) => setPick(event.target.value)} className="flex-1">
                <option value="">{available.length ? "Select a student to add" : "No more students to add"}</option>
                {available.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}
              </NativeSelect>
              <Button onClick={add} disabled={!pick || busy}><UserPlus className="h-4 w-4" />Add</Button>
            </div>
          )}
          <div className="max-h-72 divide-y overflow-y-auto rounded-lg border">
            {!members && <p className="p-4 text-center text-sm text-muted-foreground">Loading students...</p>}
            {members?.length === 0 && <p className="p-4 text-center text-sm text-muted-foreground">No students in this batch yet.</p>}
            {members?.map((student) => (
              <div key={student.id} className="flex items-center gap-3 p-3">
                <Avatar name={student.name} className="h-8 w-8" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{student.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{student.email}</p>
                </div>
                {canEdit && <Button variant="ghost" size="icon" className="h-8 w-8 text-rose-600 hover:bg-rose-50" onClick={() => remove(student.id)} aria-label={`Remove ${student.name}`}><Trash2 className="h-4 w-4" /></Button>}
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}