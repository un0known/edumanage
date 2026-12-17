"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export type ApiBatch = {
  id: string;
  name: string;
  courseId: string;
  teacherId: string | null;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  maxStudents: number;
  days: string[];
  status: "ACTIVE" | "UPCOMING" | "COMPLETED";
  course: { id: string; name: string; code: string };
  teacher: { id: string; name: string } | null;
  _count: { students: number };
};

export function useBatches() {
  const [batches, setBatches] = useState<ApiBatch[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    api<ApiBatch[]>("/batches")
      .then(setBatches)
      .catch((e: Error) => setError(e.message));
  }, [version]);

  return { batches, error, reload: () => setVersion((v) => v + 1) };
}