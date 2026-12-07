import {
  BookOpen,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  Settings,
  Users,
  UserSquare2,
} from "lucide-react";
import type { NavItem } from "@/types";

export const ownerNavigation: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Students", href: "/students", icon: Users },
  { title: "Teachers", href: "/teachers", icon: UserSquare2 },
  { title: "Courses", href: "/courses", icon: BookOpen },
  { title: "Batches", href: "/batches", icon: GraduationCap },
  { title: "Attendance", href: "/attendance", icon: CalendarCheck },
  { title: "Fees", href: "/fees", icon: CreditCard },
  { title: "Examinations", href: "/examinations", icon: ClipboardList },
  { title: "Results", href: "/results", icon: FileText },
  { title: "Announcements", href: "/announcements", icon: Megaphone },
  { title: "Settings", href: "/settings", icon: Settings },
];

export const studentNavigation: NavItem[] = [
  { title: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard },
  { title: "My Profile", href: "/student/profile", icon: UserSquare2 },
  { title: "Attendance", href: "/student/attendance", icon: CalendarCheck },
  { title: "Fees", href: "/student/fees", icon: CreditCard },
  { title: "Results", href: "/student/results", icon: FileText },
  { title: "Timetable", href: "/student/timetable", icon: ClipboardList },
  { title: "Announcements", href: "/student/announcements", icon: Megaphone },
];

export const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/students": "Students",
  "/teachers": "Teachers",
  "/courses": "Courses",
  "/batches": "Batches",
  "/attendance": "Attendance",
  "/fees": "Fees",
  "/examinations": "Examinations",
  "/results": "Results",
  "/announcements": "Announcements",
  "/settings": "Settings",
  "/student/dashboard": "Dashboard",
  "/student/profile": "My Profile",
  "/student/attendance": "Attendance",
  "/student/fees": "Fees",
  "/student/results": "Results",
  "/student/timetable": "Timetable",
  "/student/announcements": "Announcements",
};
