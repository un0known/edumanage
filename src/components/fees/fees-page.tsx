"use client";

import { useMemo, useState } from "react";
import { Banknote, CheckCircle2, Clock3, Plus, Receipt, Search } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, StatCard, DataTableShell, FormField, TableToolbar } from "@/components/shared/page";
import { Avatar, Badge, Button, Card, CardContent, Input } from "@/components/ui";
import { NativeSelect } from "@/components/ui/select";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { courses, payments as initialPayments, students } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Payment, PaymentStatus } from "@/types";

export function FeesPage() {
  const [payments, setPayments] = useState(initialPayments);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | PaymentStatus>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [studentId, setStudentId] = useState(students[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<NonNullable<Payment["method"]>>("upi");

  const filtered = useMemo(() => payments.filter((payment) => {
    const student = students.find((item) => item.id === payment.studentId);
    const matchesSearch = [student?.fullName ?? "", payment.receiptNumber].some((value) => value.toLowerCase().includes(search.toLowerCase()));
    return matchesSearch && (status === "all" || payment.status === status);
  }), [payments, search, status]);

  const collected = payments.reduce((total, payment) => total + payment.paidAmount, 0);
  const pending = payments.reduce((total, payment) => total + payment.totalAmount - payment.paidAmount, 0);

  function recordPayment(event: React.FormEvent) {
    event.preventDefault();
    const student = students.find((item) => item.id === studentId);
    if (!student || !Number(amount)) return;
    const total = courses.find((course) => course.id === student.courseId)?.fees ?? 0;
    const payment: Payment = {
      id: `payment-${crypto.randomUUID()}`,
      receiptNumber: `RCP-2026-${String(payments.length + 1).padStart(3, "0")}`,
      studentId,
      courseId: student.courseId,
      amount: Number(amount),
      totalAmount: total,
      paidAmount: Math.min(Number(amount), total),
      dueDate: new Date().toISOString().slice(0, 10),
      paymentDate: new Date().toISOString().slice(0, 10),
      status: Number(amount) >= total ? "paid" : "partial",
      method,
    };
    setPayments((items) => [payment, ...items]);
    toast.success("Payment recorded successfully");
    setDialogOpen(false);
    setAmount("");
  }

  return (
    <div>
      <PageHeader title="Fees" description="Track collections, pending dues, and payment receipts" action={<Button onClick={() => setDialogOpen(true)}><Plus className="h-4 w-4" />Record payment</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total collected" value={formatCurrency(collected)} change="+8.2%" helper="this term" icon={Banknote} tone="emerald" />
        <StatCard title="Pending amount" value={formatCurrency(pending)} helper="Across all students" icon={Clock3} tone="amber" />
        <StatCard title="Paid receipts" value={String(payments.filter((payment) => payment.status === "paid").length)} helper="Completed payments" icon={CheckCircle2} tone="indigo" />
        <StatCard title="Overdue accounts" value={String(payments.filter((payment) => payment.status === "overdue").length)} helper="Need follow-up" icon={Receipt} tone="rose" />
      </div>
      <Card className="mt-5">
        <CardContent className="space-y-4 p-5">
          <TableToolbar search={search} onSearch={setSearch} placeholder="Search student or receipt...">
            <NativeSelect value={status} onChange={(event) => setStatus(event.target.value as "all" | PaymentStatus)} className="w-36"><option value="all">All statuses</option><option value="paid">Paid</option><option value="partial">Partial</option><option value="pending">Pending</option><option value="overdue">Overdue</option></NativeSelect>
          </TableToolbar>
          <DataTableShell>
            <table className="w-full min-w-[1000px] text-sm">
              <thead><tr className="border-y bg-slate-50/70 text-left text-xs font-medium uppercase tracking-wide text-slate-500"><th className="px-4 py-3">Receipt</th><th className="px-4 py-3">Student</th><th className="px-4 py-3">Course</th><th className="px-4 py-3">Paid</th><th className="px-4 py-3">Balance</th><th className="px-4 py-3">Due date</th><th className="px-4 py-3">Method</th><th className="px-4 py-3">Status</th></tr></thead>
              <tbody className="divide-y">
                {filtered.map((payment) => {
                  const student = students.find((item) => item.id === payment.studentId);
                  return <tr key={payment.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 font-medium text-slate-500">{payment.receiptNumber}</td>
                    <td className="px-4 py-3.5"><div className="flex items-center gap-3"><Avatar name={student?.fullName ?? "Unknown"} className="h-8 w-8" /><div><p className="font-medium">{student?.fullName}</p><p className="text-xs text-muted-foreground">{student?.studentId}</p></div></div></td>
                    <td className="px-4 py-3.5 text-slate-600">{courses.find((course) => course.id === payment.courseId)?.name}</td>
                    <td className="px-4 py-3.5 font-medium">{formatCurrency(payment.paidAmount)}</td>
                    <td className="px-4 py-3.5 text-slate-600">{formatCurrency(payment.totalAmount - payment.paidAmount)}</td>
                    <td className="px-4 py-3.5 text-slate-600">{formatDate(payment.dueDate)}</td>
                    <td className="px-4 py-3.5 capitalize text-slate-600">{payment.method ?? "—"}</td>
                    <td className="px-4 py-3.5"><Badge variant={payment.status === "paid" ? "success" : payment.status === "overdue" ? "danger" : "warning"}>{payment.status}</Badge></td>
                  </tr>;
                })}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="flex flex-col items-center py-12 text-center"><Search className="mb-2 h-6 w-6 text-slate-400" /><p className="text-sm text-muted-foreground">No payment records match your filters.</p></div>}
          </DataTableShell>
        </CardContent>
      </Card>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent title="Record fee payment" description="Add a new payment and generate a receipt.">
          <form onSubmit={recordPayment} className="space-y-4">
            <FormField label="Student" required><NativeSelect value={studentId} onChange={(event) => setStudentId(event.target.value)}>{students.map((student) => <option key={student.id} value={student.id}>{student.fullName} · {student.studentId}</option>)}</NativeSelect></FormField>
            <FormField label="Amount received" required><Input type="number" min="1" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="Enter amount" required /></FormField>
            <FormField label="Payment method"><NativeSelect value={method} onChange={(event) => setMethod(event.target.value as NonNullable<Payment["method"]>)}><option value="upi">UPI</option><option value="cash">Cash</option><option value="card">Card</option><option value="bank">Bank transfer</option></NativeSelect></FormField>
            <div className="flex justify-end gap-2 border-t pt-4"><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit">Record payment</Button></div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}