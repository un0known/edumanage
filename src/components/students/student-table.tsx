"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Pencil, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, TableToolbar, DataTableShell } from "@/components/shared/page";
import { Button, Card, CardContent, Badge, Avatar } from "@/components/ui";
import { NativeSelect } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { getBatchName, getCourseName, students as initialStudents } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import type { Student, Status } from "@/types";

const PAGE_SIZE = 8;

export function StudentTable() {
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [search, setSearch] = useState("");
  const [batch, setBatch] = useState("all");
  const [status, setStatus] = useState<"all" | Status>("all");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<Student | null>(null);

  const filtered = useMemo(() => {
    return students.filter((student) => {
      const matchesSearch = [student.fullName, student.email, student.studentId].some((field) => field.toLowerCase().includes(search.toLowerCase()));
      const matchesBatch = batch === "all" || student.batchId === batch;
      const matchesStatus = status === "all" || student.status === status;
      return matchesSearch && matchesBatch && matchesStatus;
    });
  }, [students, search, batch, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStudents = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function removeStudent() {
    if (!deleting) return;
    setStudents((items) => items.filter((item) => item.id !== deleting.id));
    toast.success("Student deleted");
  }

  return (
    <div>
      <PageHeader title="Students" description={`${students.length} students enrolled across your institute`} action={<Button asChild><Link href="/students/new"><UserPlus className="h-4 w-4" />Add student</Link></Button>} />
      <Card>
        <CardContent className="space-y-4 p-5">
          <TableToolbar search={search} onSearch={(value) => { setSearch(value); setPage(1); }} placeholder="Search students...">
            <NativeSelect value={batch} onChange={(event) => { setBatch(event.target.value); setPage(1); }} className="w-40"><option value="all">All batches</option>{Array.from(new Set(students.map((student) => student.batchId))).map((id) => <option key={id} value={id}>{getBatchName(id)}</option>)}</NativeSelect>
            <NativeSelect value={status} onChange={(event) => { setStatus(event.target.value as "all" | Status); setPage(1); }} className="w-36"><option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></NativeSelect>
          </TableToolbar>
          <DataTableShell>
            <table className="w-full min-w-[1050px] text-sm">
              <thead>
                <tr className="border-y bg-slate-50/70 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3">Student ID</th><th className="px-4 py-3">Student</th><th className="px-4 py-3">Phone</th><th className="px-4 py-3">Course</th><th className="px-4 py-3">Batch</th><th className="px-4 py-3">Admission</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {pageStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 font-medium text-slate-500">{student.studentId}</td>
                    <td className="px-4 py-3.5"><div className="flex items-center gap-3"><Avatar name={student.fullName} className="h-8 w-8" /><div><p className="font-medium text-slate-900">{student.fullName}</p><p className="text-xs text-muted-foreground">{student.email}</p></div></div></td>
                    <td className="px-4 py-3.5 text-slate-600">{student.phone}</td>
                    <td className="px-4 py-3.5 text-slate-600">{getCourseName(student.courseId)}</td>
                    <td className="px-4 py-3.5"><Badge variant="secondary">{getBatchName(student.batchId)}</Badge></td>
                    <td className="px-4 py-3.5 text-slate-600">{formatDate(student.admissionDate)}</td>
                    <td className="px-4 py-3.5"><Badge variant={student.status === "active" ? "success" : "secondary"}>{student.status}</Badge></td>
                    <td className="px-4 py-3.5"><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => router.push(`/students/${student.id}`)} aria-label={`View ${student.fullName}`}><Eye className="h-4 w-4" /></Button><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => router.push(`/students/${student.id}/edit`)} aria-label={`Edit ${student.fullName}`}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" className="h-8 w-8 text-rose-600 hover:bg-rose-50 hover:text-rose-700" onClick={() => setDeleting(student)} aria-label={`Delete ${student.fullName}`}><Trash2 className="h-4 w-4" /></Button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {pageStudents.length === 0 && <div className="py-12 text-center text-sm text-muted-foreground">No students match your filters.</div>}
          </DataTableShell>
          <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">Showing {pageStudents.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} students</p>
            <div className="flex items-center gap-2"><Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setPage((value) => value - 1)}>Previous</Button><span className="text-sm text-muted-foreground">Page {currentPage} of {totalPages}</span><Button variant="outline" size="sm" disabled={currentPage === totalPages} onClick={() => setPage((value) => value + 1)}>Next</Button></div>
          </div>
        </CardContent>
      </Card>
      <ConfirmDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)} title="Delete student?" description={`This will permanently remove ${deleting?.fullName ?? "this student"} and their records.`} onConfirm={removeStudent} />
    </div>
  );
}
