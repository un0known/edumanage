import { Suspense } from "react";
import { StudentForm } from "@/components/students/student-form";

export default function EditStudentPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="py-12 text-center text-sm text-muted-foreground">Loading student...</div>}><EditStudentForm params={params} /></Suspense>;
}

async function EditStudentForm({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StudentForm studentId={id} />;
}
