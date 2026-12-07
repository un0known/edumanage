import Link from "next/link";
import { GraduationCap } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-indigo-700 p-10 text-white lg:flex">
        <Link href="/dashboard" className="flex items-center gap-2.5"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15"><GraduationCap className="h-5 w-5" /></div><span className="text-xl font-semibold">EduManage</span></Link>
        <div className="max-w-md"><h1 className="text-3xl font-semibold leading-tight">Manage your institute with clarity and confidence.</h1><p className="mt-4 leading-7 text-indigo-100">Students, teachers, attendance, fees, examinations, and more — all in one modern platform.</p><div className="mt-8 grid grid-cols-3 gap-4"><div className="rounded-xl bg-white/10 p-4"><p className="text-2xl font-semibold">1,200+</p><p className="mt-1 text-xs text-indigo-100">Students managed</p></div><div className="rounded-xl bg-white/10 p-4"><p className="text-2xl font-semibold">98%</p><p className="mt-1 text-xs text-indigo-100">Attendance tracked</p></div><div className="rounded-xl bg-white/10 p-4"><p className="text-2xl font-semibold">24/7</p><p className="mt-1 text-xs text-indigo-100">Access anywhere</p></div></div></div>
        <p className="text-xs text-indigo-200">© 2026 EduManage. All rights reserved.</p>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <Link href="/dashboard" className="mb-8 flex items-center justify-center gap-2.5 lg:hidden"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white"><GraduationCap className="h-5 w-5" /></div><span className="text-xl font-semibold">EduManage</span></Link>
          {children}
        </div>
      </div>
    </div>
  );
}