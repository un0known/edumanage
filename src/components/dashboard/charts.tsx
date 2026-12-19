"use client";

import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui";
import { revenueByMonth } from "@/lib/mock-data";
import { useAttendanceSummary, useTodayString } from "@/lib/use-attendance-summary";

const tooltipStyle = {
  border: "1px solid #e2e8f0",
  borderRadius: "10px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
  fontSize: "12px",
};

export function RevenueChart() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Revenue overview</CardTitle>
        <CardDescription>Income and expenses for the last six months</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueByMonth} barGap={6}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} tickFormatter={(value) => `₹${value / 1000}k`} />
              <Tooltip contentStyle={tooltipStyle} formatter={(value) => `₹${Number(value).toLocaleString("en-IN")}`} />
              <Bar dataKey="revenue" name="Revenue" fill="#4f46e5" radius={[5, 5, 0, 0]} maxBarSize={28} />
              <Bar dataKey="expenses" name="Expenses" fill="#c7d2fe" radius={[5, 5, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function AdmissionChart() {
  const data = [
    { month: "Jul", students: 8 },
    { month: "Aug", students: 14 },
    { month: "Sep", students: 11 },
    { month: "Oct", students: 19 },
    { month: "Nov", students: 24 },
    { month: "Dec", students: 28 },
  ];
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>New admissions</CardTitle>
        <CardDescription>Monthly student enrollment growth</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="students" name="Students" stroke="#4f46e5" strokeWidth={2.5} dot={{ fill: "#4f46e5", r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function AttendanceChart() {
  const colors = ["#4f46e5", "#f59e0b", "#e11d48"];
  const today = useTodayString();
  const { summary, error } = useAttendanceSummary(today);

  // Counts for the donut, and percentages for the legend
  const total = summary?.total ?? 0;
  const data = [
    { name: "Present", value: summary?.present ?? 0 },
    { name: "Late", value: summary?.late ?? 0 },
    { name: "Absent", value: summary?.absent ?? 0 },
  ];
  const percent = (value: number) => (total ? Math.round((value / total) * 100) : 0);

  // Text shown instead of the chart when there is nothing to draw
  const message = error
    ? "Attendance is not available."
    : !summary
      ? "Loading attendance..."
      : total === 0
        ? "No attendance marked for today yet."
        : null;

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Today&apos;s attendance</CardTitle>
        <CardDescription>Overall attendance across all batches</CardDescription>
      </CardHeader>
      <CardContent>
        {message ? (
          <div className="flex h-44 items-center justify-center text-sm text-muted-foreground">{message}</div>
        ) : (
          <div className="flex items-center gap-4">
            <div className="h-44 w-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={72} paddingAngle={3}>
                    {data.map((entry, index) => <Cell key={entry.name} fill={colors[index]} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(value) => `${value} students`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-3">
              {data.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors[index] }} />{item.name}</span>
                  <span className="font-semibold">{percent(item.value)}%</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* The last 3 days: weekday name and the share of students who attended */}
        <div className="mt-4 grid grid-cols-3 gap-2 border-t pt-4 text-center">
          {(summary?.recent ?? []).map((day) => (
            <div key={day.date}>
              <p className="text-xs text-muted-foreground">{new Date(`${day.date}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short" })}</p>
              <p className="mt-1 text-sm font-semibold">{day.percentage === null ? "—" : `${day.percentage}%`}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}