"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, FormField } from "@/components/shared/page";
import { Button, Card, CardContent, Input, Textarea } from "@/components/ui";
import { NativeSelect } from "@/components/ui/select";
import { batches, courses, getStudent } from "@/lib/mock-data";
import { studentSchema, type StudentInput } from "@/lib/validations";

export function StudentForm({ studentId }: { studentId?: string }) {
  const router = useRouter();
  const student = studentId ? getStudent(studentId) : undefined;
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<StudentInput>({
    resolver: zodResolver(studentSchema),
    defaultValues: student ? {
      fullName: student.fullName,
      email: student.email,
      phone: student.phone,
      dateOfBirth: student.dateOfBirth,
      gender: student.gender,
      address: student.address,
      parentName: student.parentName,
      parentPhone: student.parentPhone,
      courseId: student.courseId,
      batchId: student.batchId,
      admissionDate: student.admissionDate,
      status: student.status,
    } : { fullName: "", email: "", phone: "", dateOfBirth: "", gender: "male", address: "", parentName: "", parentPhone: "", courseId: "", batchId: "", admissionDate: "", status: "active" },
  });

  useEffect(() => {
    if (!student) setValue("admissionDate", new Date().toISOString().slice(0, 10));
  }, [student, setValue]);

  async function onSubmit() {
    await new Promise((resolve) => setTimeout(resolve, 450));
    toast.success(studentId ? "Student updated successfully" : "Student added successfully");
    router.push("/students");
  }

  return (
    <div>
      <PageHeader title={studentId ? "Edit student" : "Add new student"} description={studentId ? "Update student information and enrollment details." : "Enter the student's personal and enrollment details."} action={<Button variant="outline" asChild><Link href="/students"><ArrowLeft className="h-4 w-4" />Back to students</Link></Button>} />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Card><CardContent className="p-5"><h2 className="mb-4 text-base font-semibold">Personal information</h2><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <FormField label="Full name" required error={errors.fullName?.message}><Input {...register("fullName")} placeholder="Enter full name" /></FormField>
          <FormField label="Email" required error={errors.email?.message}><Input type="email" {...register("email")} placeholder="student@example.com" /></FormField>
          <FormField label="Phone" required error={errors.phone?.message}><Input {...register("phone")} placeholder="+91 98765 43210" /></FormField>
          <FormField label="Date of birth" required error={errors.dateOfBirth?.message}><Input type="date" {...register("dateOfBirth")} /></FormField>
          <FormField label="Gender" required error={errors.gender?.message}><NativeSelect {...register("gender")}><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></NativeSelect></FormField>
          <FormField label="Profile image"><Input type="file" accept="image/*" className="file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-2 file:py-1 file:text-xs" /></FormField>
          <div className="md:col-span-2 lg:col-span-3"><FormField label="Address" required error={errors.address?.message}><Textarea {...register("address")} placeholder="Enter full address" rows={2} /></FormField></div>
        </div></CardContent></Card>
        <Card><CardContent className="p-5"><h2 className="mb-4 text-base font-semibold">Parent / guardian</h2><div className="grid gap-4 md:grid-cols-2">
          <FormField label="Parent name" required error={errors.parentName?.message}><Input {...register("parentName")} placeholder="Parent or guardian name" /></FormField>
          <FormField label="Parent phone" required error={errors.parentPhone?.message}><Input {...register("parentPhone")} placeholder="+91 98765 43210" /></FormField>
        </div></CardContent></Card>
        <Card><CardContent className="p-5"><h2 className="mb-4 text-base font-semibold">Enrollment details</h2><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <FormField label="Course" required error={errors.courseId?.message}><NativeSelect {...register("courseId")}><option value="">Select course</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}</NativeSelect></FormField>
          <FormField label="Batch" required error={errors.batchId?.message}><NativeSelect {...register("batchId")}><option value="">Select batch</option>{batches.map((batch) => <option key={batch.id} value={batch.id}>{batch.name}</option>)}</NativeSelect></FormField>
          <FormField label="Admission date" required error={errors.admissionDate?.message}><Input type="date" {...register("admissionDate")} /></FormField>
          <FormField label="Status" required error={errors.status?.message}><NativeSelect {...register("status")}><option value="active">Active</option><option value="inactive">Inactive</option></NativeSelect></FormField>
        </div></CardContent></Card>
        <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => router.push("/students")}>Cancel</Button><Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving..." : studentId ? "Save changes" : "Add student"}</Button></div>
      </form>
    </div>
  );
}
