"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarCheck, Check, Clock3, Save, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, StatCard } from "@/components/shared/page";
import { Avatar, Badge, Button, Card, CardContent, Input } from "@/components/ui";
import { NativeSelect } from "@/components/ui/select";
import { api } from "@/lib/api";
import { useBatches } from "@/lib/use-batches";
import { cn, formatDate } from "@/lib/utils";

type Mark = "present" | "late" | "absent";

// One line of the sheet returned by the backend
type SheetRow = {
  studentId: string;
  name: string;
  email: string;
  status: "PRESENT" | "LATE" | "ABSENT" | null; // null = not saved yet
  attendancePercentage: number | null;          // null = no history yet
};

// Today's date as "YYYY-MM-DD" in the user's own time zone
function todayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function AttendancePage() {
  const { batches } = useBatches();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // The chosen batch and date live in the web address, so a refresh keeps them
  const batchParam = searchParams.get("batch") ?? "";
  const date = searchParams.get("date") ?? todayString();

  const [sheet, setSheet] = useState<{ key: string; rows: SheetRow[] } | null>(null);
  const [edits, setEdits] = useState<{ key: string; marks: Record<string, Mark> }>({ key: "", marks: {} });
  const [reloadCount, setReloadCount] = useState(0);
  const [saving, setSaving] = useState(false);

  // Use the batch from the address if it exists, otherwise the first batch
  const activeBatchId = batches?.some((b) => b.id === batchParam) ? batchParam : batches?.[0]?.id ?? "";
  const activeBatch = batches?.find((b) => b.id === activeBatchId);

  // "key" identifies one batch + one day. Loaded rows and unsaved marks only
  // count while the key still matches, so changing batch/date starts fresh.
  const sheetKey = `${activeBatchId}|${date}`;
  const rows = sheet?.key === sheetKey ? sheet.rows : null; // null = still loading
  const marks = edits.key === sheetKey ? edits.marks : {};

  // Change the batch or the date by updating the address
  function pick(next: { batch?: string; date?: string }) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("batch", next.batch ?? activeBatchId);
    params.set("date", next.date ?? date);
    router.replace(`${pathname}?${params.toString()}`);
  }

  // Load the sheet whenever the batch or the date changes (or after saving)
  useEffect(() => {
    if (!activeBatchId || !date) return;
    let cancelled = false; // ignore answers that arrive after we moved on
    api<SheetRow[]>(`/attendance?batchId=${activeBatchId}&date=${date}`)
      .then((loaded) => {
        if (!cancelled) setSheet({ key: sheetKey, rows: loaded });
      })
      .catch((e: Error) => {
        if (!cancelled) toast.error(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [activeBatchId, date, sheetKey, reloadCount]);

  // The mark shown for a student: unsaved edit first, then saved mark, else "present"
  function statusOf(row: SheetRow): Mark {
    return marks[row.studentId] ?? (row.status ? (row.status.toLowerCase() as Mark) : "present");
  }

  const count = (status: Mark) => (rows ?? []).filter((row) => statusOf(row) === status).length;

  // Three states for the status line under the table
  const anySaved = (rows ?? []).some((row) => row.status !== null);
  const hasUnsaved = (rows ?? []).some((row) => {
    const edited = marks[row.studentId];
    return edited !== undefined && edited !== (row.status ? row.status.toLowerCase() : "present");
  });

  // Ask the browser to warn before closing or refreshing with unsaved changes
  useEffect(() => {
    if (!hasUnsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasUnsaved]);

  function setMark(studentId: string, status: Mark) {
    setEdits({ key: sheetKey, marks: { ...marks, [studentId]: status } });
  }

  function markAll(status: Mark) {
    setEdits({ key: sheetKey, marks: Object.fromEntries((rows ?? []).map((row) => [row.studentId, status])) });
  }

  // Send every student's mark to the backend in one request
  async function save() {
    if (!rows || rows.length === 0) return;
    setSaving(true);
    try {
      await api("/attendance", {
        method: "PUT",
        body: JSON.stringify({
          batchId: activeBatchId,
          date,
          records: rows.map((row) => ({ studentId: row.studentId, status: statusOf(row).toUpperCase() })),
        }),
      });
      toast.success("Attendance saved successfully");
      setReloadCount((c) => c + 1); // reload so saved marks and percentages update
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save attendance");
    } finally {
      setSaving(false);
    }
  }

  // Message shown instead of the table when there is nothing to list
  const message = !batches
    ? "Loading batches..."
    : batches.length === 0
      ? "Create a batch first, then enrol students in it."
      : !rows
        ? "Loading students..."
        : rows.length === 0
          ? "No students are enrolled in this batch yet. Add them from the Batches page."
          : null;

  return (
    <div>
      <PageHeader
        title="Attendance"
        description="Track and manage daily student attendance"
        action={<Button onClick={save} disabled={saving || !rows || rows.length === 0}><Save className="h-4 w-4" />{saving ? "Saving..." : "Save attendance"}</Button>}
      />

      {/* Three summary cards, counted from the marks currently on screen */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Present" value={String(count("present"))} helper={`${rows?.length ?? 0} students`} icon={Check} tone="emerald" />
        <StatCard title="Late arrivals" value={String(count("late"))} helper="Marked for this day" icon={Clock3} tone="amber" />
        <StatCard title="Absent" value={String(count("absent"))} helper={formatDate(date)} icon={X} tone="rose" />
      </div>

      <Card className="mt-5">
        <CardContent className="space-y-4 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {/* suppressHydrationWarning: server and browser may disagree about "today" */}
              <Input type="date" value={date} onChange={(event) => event.target.value && pick({ date: event.target.value })} className="w-44" suppressHydrationWarning />
              <NativeSelect value={activeBatchId} onChange={(event) => pick({ batch: event.target.value })} className="w-56">
                {(batches ?? []).map((batch) => <option key={batch.id} value={batch.id}>{batch.name}</option>)}
              </NativeSelect>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => markAll("present")}>Mark all present</Button>
              <Button variant="outline" size="sm" onClick={() => markAll("absent")}>Mark all absent</Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-sm">
              <thead>
                <tr className="border-y bg-slate-50/70 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Batch</th>
                  <th className="px-4 py-3">Overall attendance</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Mark attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {(rows ?? []).map((row) => {
                  const status = statusOf(row);
                  return (
                    <tr key={row.studentId} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={row.name} className="h-8 w-8" />
                          <div>
                            <p className="font-medium">{row.name}</p>
                            <p className="text-xs text-muted-foreground">{row.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{activeBatch?.name}</td>
                      <td className="px-4 py-3.5">
                        {row.attendancePercentage === null ? (
                          <span className="text-xs text-muted-foreground">No data yet</span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-20 rounded-full bg-slate-100"><div className="h-1.5 rounded-full bg-indigo-500" style={{ width: `${row.attendancePercentage}%` }} /></div>
                            <span className="text-xs text-muted-foreground">{row.attendancePercentage}%</span>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center"><Badge variant={status === "present" ? "success" : status === "late" ? "warning" : "danger"}>{status}</Badge></td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-1">
                          <Button size="sm" variant={status === "present" ? "default" : "outline"} className={cn(status === "present" && "bg-emerald-600 hover:bg-emerald-700")} onClick={() => setMark(row.studentId, "present")}>Present</Button>
                          <Button size="sm" variant={status === "late" ? "default" : "outline"} className={cn(status === "late" && "bg-amber-500 hover:bg-amber-600")} onClick={() => setMark(row.studentId, "late")}>Late</Button>
                          <Button size="sm" variant={status === "absent" ? "destructive" : "outline"} onClick={() => setMark(row.studentId, "absent")}>Absent</Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {message && <p className="py-12 text-center text-sm text-muted-foreground">{message}</p>}
          </div>

          {/* Tells the user clearly whether this day is saved in the database */}
          {rows && rows.length > 0 && (
            <div className={cn("flex items-center gap-2 rounded-lg p-3 text-sm", hasUnsaved ? "bg-amber-50 text-amber-700" : anySaved ? "bg-emerald-50 text-emerald-700" : "bg-indigo-50 text-indigo-700")}>
              <CalendarCheck className="h-4 w-4 shrink-0" />
              {hasUnsaved
                ? "You have unsaved changes. Press Save attendance, or they will be lost on refresh."
                : anySaved
                  ? `Attendance for ${formatDate(date)} is saved.`
                  : `Nothing is saved for ${formatDate(date)} yet. Students start as Present. Press Save attendance to store it.`}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}