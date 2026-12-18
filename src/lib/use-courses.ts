"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export type ApiCourse = {
  id: string;
  name: string;
  code: string;
  duration: string;
  fees: number;
  description: string;
  color: string;
  status: "ACTIVE" | "INACTIVE";
  // These three come from the batches (read-only, calculated by the backend)
  batchCount: number;
  studentCount: number;
  teachers: { id: string; name: string }[];
};

export function useCourses() {
  const [courses, setCourses] = useState<ApiCourse[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    api<ApiCourse[]>("/courses")
      .then(setCourses)
      .catch((e: Error) => setError(e.message));
  }, [version]);

  return { courses, error, reload: () => setVersion((v) => v + 1) };
}