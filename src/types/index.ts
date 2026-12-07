export type Role = "owner" | "teacher" | "student";
export type Status = "active" | "inactive";
export type PaymentStatus = "paid" | "partial" | "pending" | "overdue";
export type AttendanceStatus = "present" | "absent" | "late";
export type ExamStatus = "upcoming" | "ongoing" | "completed";
export type AnnouncementStatus = "published" | "draft";

export interface ApiResponse<T> {
  data: T;
  message?: string;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface Student {
  id: string;
  studentId: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: "male" | "female" | "other";
  address: string;
  parentName: string;
  parentPhone: string;
  courseId: string;
  batchId: string;
  admissionDate: string;
  status: Status;
  avatar?: string;
  attendancePercentage: number;
  feeStatus: PaymentStatus;
}

export interface Teacher {
  id: string;
  teacherId: string;
  name: string;
  email: string;
  phone: string;
  qualification: string;
  experience: number;
  subjects: string[];
  assignedBatches: string[];
  joiningDate: string;
  salary: number;
  status: Status;
  avatar?: string;
}

export interface Course {
  id: string;
  name: string;
  code: string;
  duration: string;
  fees: number;
  description: string;
  teacherIds: string[];
  studentsCount: number;
  status: Status;
  color: string;
}

export interface Batch {
  id: string;
  name: string;
  courseId: string;
  teacherId: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  maxStudents: number;
  enrolledStudents: number;
  status: "active" | "upcoming" | "completed";
  days: string[];
}

export interface Payment {
  id: string;
  receiptNumber: string;
  studentId: string;
  courseId: string;
  amount: number;
  totalAmount: number;
  paidAmount: number;
  dueDate: string;
  paymentDate?: string;
  status: PaymentStatus;
  method?: "cash" | "upi" | "card" | "bank";
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  batchId: string;
  date: string;
  status: AttendanceStatus;
}

export interface Examination {
  id: string;
  name: string;
  batchId: string;
  courseId: string;
  subject: string;
  date: string;
  startTime: string;
  duration: number;
  totalMarks: number;
  passingMarks: number;
  status: ExamStatus;
}

export interface Result {
  id: string;
  studentId: string;
  examinationId: string;
  obtainedMarks: number;
  totalMarks: number;
  grade: string;
  status: "pass" | "fail";
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  audience: "all" | "students" | "teachers" | "batch";
  batchId?: string;
  status: AnnouncementStatus;
  createdAt: string;
  author: string;
}

export interface Institute {
  id: string;
  name: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  logo?: string;
  establishedYear: number;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  instituteId: string;
  avatar?: string;
}

export interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}
