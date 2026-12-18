import { Suspense } from "react";
import { AttendancePage } from "@/components/attendance/attendance-page";

export default function AttendanceRoute() {
  // Suspense is required because the page reads ?batch=...&date=... from the URL
  return (
    <Suspense>
      <AttendancePage />
    </Suspense>
  );
}