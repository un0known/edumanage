"use client";

import { startTransition, useEffect, useState } from "react";
import { api } from "@/lib/api";

export type AttendanceSummary = {
  date: string;
  present: number;
  late: number;
  absent: number;
  total: number;
  recent: { date: string; total: number; attended: number; percentage: number | null }[];
};

// Today's date as "YYYY-MM-DD" in the user's own time zone
export function todayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function useTodayString() {
  const [today, setToday] = useState<string | null>(null);

  useEffect(() => {
    startTransition(() => setToday(todayString()));
  }, []);

  return today;
}

export function useAttendanceSummary(date: string | null) {
  const [state, setState] = useState<{ date: string; data: AttendanceSummary } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!date) return;
    let cancelled = false; // ignore answers that arrive after the date changed
    api<AttendanceSummary>(`/attendance/summary?date=${date}`)
      .then((data) => {
        if (!cancelled) setState({ date, data });
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [date]);

  // Only return data that belongs to the requested date
  return { summary: state?.date === date ? state.data : null, error };
}