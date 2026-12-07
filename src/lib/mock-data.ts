import type { Announcement, AttendanceRecord, Batch, Course, Examination, Institute, Payment, Result, Student, Teacher } from "@/types";

export const institute: Institute = {
  id: "inst-1",
  name: "Apex Learning Academy",
  ownerName: "Aarav Sharma",
  email: "admin@apexlearning.in",
  phone: "+91 98765 43210",
  address: "42, Knowledge Park, Indore, Madhya Pradesh 452001",
  establishedYear: 2016,
};

export const courses: Course[] = [
  { id: "course-1", name: "JEE Advanced", code: "JEE-A", duration: "24 months", fees: 180000, description: "Comprehensive classroom program for JEE Advanced with advanced physics, chemistry, and mathematics.", teacherIds: ["teacher-1", "teacher-2", "teacher-3"], studentsCount: 64, status: "active", color: "indigo" },
  { id: "course-2", name: "NEET Foundation", code: "NEET-F", duration: "12 months", fees: 95000, description: "Foundation course covering biology, physics, and chemistry for medical aspirants.", teacherIds: ["teacher-3", "teacher-4"], studentsCount: 48, status: "active", color: "emerald" },
  { id: "course-3", name: "Class 12 Science", code: "XII-SCI", duration: "10 months", fees: 65000, description: "Board-focused science program with regular assessments and doubt-clearing sessions.", teacherIds: ["teacher-1", "teacher-5"], studentsCount: 52, status: "active", color: "violet" },
  { id: "course-4", name: "NTSE Preparation", code: "NTSE", duration: "6 months", fees: 38000, description: "Targeted preparation for NTSE with mentorship and mock examinations.", teacherIds: ["teacher-2", "teacher-6"], studentsCount: 28, status: "active", color: "amber" },
];

export const batches: Batch[] = [
  { id: "batch-1", name: "JEE Alpha", courseId: "course-1", teacherId: "teacher-1", startDate: "2026-04-01", endDate: "2027-03-31", startTime: "07:00", endTime: "09:30", maxStudents: 40, enrolledStudents: 34, status: "active", days: ["Mon", "Wed", "Fri"] },
  { id: "batch-2", name: "NEET Achievers", courseId: "course-2", teacherId: "teacher-4", startDate: "2026-05-15", endDate: "2027-04-30", startTime: "15:00", endTime: "17:00", maxStudents: 36, enrolledStudents: 29, status: "active", days: ["Mon", "Tue", "Thu"] },
  { id: "batch-3", name: "Class XII - A", courseId: "course-3", teacherId: "teacher-5", startDate: "2026-06-01", endDate: "2027-03-15", startTime: "10:00", endTime: "12:00", maxStudents: 42, enrolledStudents: 38, status: "active", days: ["Tue", "Thu", "Sat"] },
  { id: "batch-4", name: "NTSE Rising Stars", courseId: "course-4", teacherId: "teacher-6", startDate: "2026-07-01", endDate: "2026-12-31", startTime: "16:00", endTime: "18:00", maxStudents: 30, enrolledStudents: 22, status: "active", days: ["Wed", "Sat"] },
  { id: "batch-5", name: "JEE Omega", courseId: "course-1", teacherId: "teacher-2", startDate: "2027-01-10", endDate: "2028-03-31", startTime: "08:00", endTime: "10:30", maxStudents: 38, enrolledStudents: 0, status: "upcoming", days: ["Mon", "Wed", "Fri"] },
];

export const teachers: Teacher[] = [
  { id: "teacher-1", teacherId: "TCH001", name: "Dr. Neha Verma", email: "neha.verma@apexlearning.in", phone: "+91 98234 11001", qualification: "Ph.D. in Physics", experience: 12, subjects: ["Physics"], assignedBatches: ["batch-1", "batch-3"], joiningDate: "2018-06-10", salary: 95000, status: "active" },
  { id: "teacher-2", teacherId: "TCH002", name: "Rajesh Kumar", email: "rajesh.kumar@apexlearning.in", phone: "+91 98234 11002", qualification: "M.Sc. Mathematics", experience: 9, subjects: ["Mathematics"], assignedBatches: ["batch-1", "batch-5"], joiningDate: "2019-04-15", salary: 78000, status: "active" },
  { id: "teacher-3", teacherId: "TCH003", name: "Priya Menon", email: "priya.menon@apexlearning.in", phone: "+91 98234 11003", qualification: "M.Sc. Chemistry", experience: 8, subjects: ["Chemistry", "Biology"], assignedBatches: ["batch-2"], joiningDate: "2020-01-20", salary: 72000, status: "active" },
  { id: "teacher-4", teacherId: "TCH004", name: "Dr. Kavita Rao", email: "kavita.rao@apexlearning.in", phone: "+91 98234 11004", qualification: "Ph.D. in Zoology", experience: 15, subjects: ["Biology"], assignedBatches: ["batch-2"], joiningDate: "2017-08-01", salary: 105000, status: "active" },
  { id: "teacher-5", teacherId: "TCH005", name: "Amit Sinha", email: "amit.sinha@apexlearning.in", phone: "+91 98234 11005", qualification: "M.Sc. Physics", experience: 7, subjects: ["Physics", "Mathematics"], assignedBatches: ["batch-3"], joiningDate: "2021-03-11", salary: 68000, status: "active" },
  { id: "teacher-6", teacherId: "TCH006", name: "Sneha Kulkarni", email: "sneha.kulkarni@apexlearning.in", phone: "+91 98234 11006", qualification: "M.A. English, B.Ed.", experience: 6, subjects: ["English", "Mental Ability"], assignedBatches: ["batch-4"], joiningDate: "2022-07-05", salary: 56000, status: "active" },
];

export const students: Student[] = [
  { id: "student-1", studentId: "STU001", fullName: "Aarohi Mehta", email: "aarohi.mehta@example.com", phone: "+91 98765 11001", dateOfBirth: "2008-07-14", gender: "female", address: "14 Rajendra Nagar, Indore", parentName: "Suresh Mehta", parentPhone: "+91 98765 21001", courseId: "course-1", batchId: "batch-1", admissionDate: "2026-04-02", status: "active", attendancePercentage: 94, feeStatus: "paid" },
  { id: "student-2", studentId: "STU002", fullName: "Vihaan Gupta", email: "vihaan.gupta@example.com", phone: "+91 98765 11002", dateOfBirth: "2007-11-03", gender: "male", address: "28 Vijay Nagar, Indore", parentName: "Alok Gupta", parentPhone: "+91 98765 21002", courseId: "course-1", batchId: "batch-1", admissionDate: "2026-04-03", status: "active", attendancePercentage: 88, feeStatus: "partial" },
  { id: "student-3", studentId: "STU003", fullName: "Anaya Singh", email: "anaya.singh@example.com", phone: "+91 98765 11003", dateOfBirth: "2008-02-21", gender: "female", address: "9 Scheme 78, Indore", parentName: "Rohit Singh", parentPhone: "+91 98765 21003", courseId: "course-2", batchId: "batch-2", admissionDate: "2026-05-16", status: "active", attendancePercentage: 91, feeStatus: "paid" },
  { id: "student-4", studentId: "STU004", fullName: "Kabir Malhotra", email: "kabir.malhotra@example.com", phone: "+91 98765 11004", dateOfBirth: "2007-08-30", gender: "male", address: "51 Palasia, Indore", parentName: "Nitin Malhotra", parentPhone: "+91 98765 21004", courseId: "course-3", batchId: "batch-3", admissionDate: "2026-06-01", status: "active", attendancePercentage: 82, feeStatus: "overdue" },
  { id: "student-5", studentId: "STU005", fullName: "Diya Patel", email: "diya.patel@example.com", phone: "+91 98765 11005", dateOfBirth: "2008-12-12", gender: "female", address: "7 Bhawarkua, Indore", parentName: "Manish Patel", parentPhone: "+91 98765 21005", courseId: "course-3", batchId: "batch-3", admissionDate: "2026-06-02", status: "active", attendancePercentage: 97, feeStatus: "paid" },
  { id: "student-6", studentId: "STU006", fullName: "Arjun Rathore", email: "arjun.rathore@example.com", phone: "+91 98765 11006", dateOfBirth: "2008-01-09", gender: "male", address: "33 Sudama Nagar, Indore", parentName: "Devendra Rathore", parentPhone: "+91 98765 21006", courseId: "course-2", batchId: "batch-2", admissionDate: "2026-05-20", status: "active", attendancePercentage: 76, feeStatus: "pending" },
  { id: "student-7", studentId: "STU007", fullName: "Ishita Bose", email: "ishita.bose@example.com", phone: "+91 98765 11007", dateOfBirth: "2009-04-17", gender: "female", address: "18 Saket Nagar, Indore", parentName: "Subhash Bose", parentPhone: "+91 98765 21007", courseId: "course-4", batchId: "batch-4", admissionDate: "2026-07-03", status: "active", attendancePercentage: 93, feeStatus: "paid" },
  { id: "student-8", studentId: "STU008", fullName: "Reyansh Joshi", email: "reyansh.joshi@example.com", phone: "+91 98765 11008", dateOfBirth: "2008-09-05", gender: "male", address: "62 Sapna Sangeeta, Indore", parentName: "Vivek Joshi", parentPhone: "+91 98765 21008", courseId: "course-4", batchId: "batch-4", admissionDate: "2026-07-04", status: "inactive", attendancePercentage: 68, feeStatus: "overdue" },
];

export const payments: Payment[] = [
  { id: "payment-1", receiptNumber: "RCP-2026-001", studentId: "student-1", courseId: "course-1", amount: 45000, totalAmount: 180000, paidAmount: 180000, dueDate: "2026-04-10", paymentDate: "2026-04-05", status: "paid", method: "upi" },
  { id: "payment-2", receiptNumber: "RCP-2026-002", studentId: "student-2", courseId: "course-1", amount: 45000, totalAmount: 180000, paidAmount: 90000, dueDate: "2026-07-10", paymentDate: "2026-06-28", status: "partial", method: "bank" },
  { id: "payment-3", receiptNumber: "RCP-2026-003", studentId: "student-3", courseId: "course-2", amount: 30000, totalAmount: 95000, paidAmount: 95000, dueDate: "2026-05-25", paymentDate: "2026-05-20", status: "paid", method: "card" },
  { id: "payment-4", receiptNumber: "RCP-2026-004", studentId: "student-4", courseId: "course-3", amount: 25000, totalAmount: 65000, paidAmount: 15000, dueDate: "2026-07-05", paymentDate: "2026-06-12", status: "overdue", method: "cash" },
  { id: "payment-5", receiptNumber: "RCP-2026-005", studentId: "student-5", courseId: "course-3", amount: 25000, totalAmount: 65000, paidAmount: 65000, dueDate: "2026-06-15", paymentDate: "2026-06-10", status: "paid", method: "upi" },
  { id: "payment-6", receiptNumber: "RCP-2026-006", studentId: "student-6", courseId: "course-2", amount: 30000, totalAmount: 95000, paidAmount: 30000, dueDate: "2026-07-15", status: "pending", method: "cash" },
  { id: "payment-7", receiptNumber: "RCP-2026-007", studentId: "student-7", courseId: "course-4", amount: 19000, totalAmount: 38000, paidAmount: 38000, dueDate: "2026-07-10", paymentDate: "2026-07-02", status: "paid", method: "upi" },
  { id: "payment-8", receiptNumber: "RCP-2026-008", studentId: "student-8", courseId: "course-4", amount: 19000, totalAmount: 38000, paidAmount: 5000, dueDate: "2026-07-01", paymentDate: "2026-06-28", status: "overdue", method: "cash" },
];

export const attendance: AttendanceRecord[] = students.flatMap((student, studentIndex) =>
  Array.from({ length: 12 }, (_, dayIndex) => ({
    id: `att-${student.id}-${dayIndex}`,
    studentId: student.id,
    batchId: student.batchId,
    date: `2026-11-${String(dayIndex + 1).padStart(2, "0")}`,
    status: (dayIndex + studentIndex) % 9 === 0 ? "absent" : (dayIndex + studentIndex) % 7 === 0 ? "late" : "present",
  })),
);

export const examinations: Examination[] = [
  { id: "exam-1", name: "Physics Unit Test 4", batchId: "batch-1", courseId: "course-1", subject: "Physics", date: "2026-12-12", startTime: "09:00", duration: 90, totalMarks: 100, passingMarks: 35, status: "upcoming" },
  { id: "exam-2", name: "Chemistry Midterm", batchId: "batch-2", courseId: "course-2", subject: "Chemistry", date: "2026-12-15", startTime: "10:00", duration: 120, totalMarks: 150, passingMarks: 52, status: "upcoming" },
  { id: "exam-3", name: "Mathematics Revision Test", batchId: "batch-3", courseId: "course-3", subject: "Mathematics", date: "2026-11-28", startTime: "09:00", duration: 90, totalMarks: 80, passingMarks: 28, status: "completed" },
  { id: "exam-4", name: "NTSE Mock Examination", batchId: "batch-4", courseId: "course-4", subject: "Mental Ability", date: "2026-12-08", startTime: "11:00", duration: 120, totalMarks: 200, passingMarks: 70, status: "upcoming" },
];

export const results: Result[] = [
  { id: "result-1", studentId: "student-4", examinationId: "exam-3", obtainedMarks: 72, totalMarks: 80, grade: "A+", status: "pass" },
  { id: "result-2", studentId: "student-5", examinationId: "exam-3", obtainedMarks: 68, totalMarks: 80, grade: "A", status: "pass" },
  { id: "result-3", studentId: "student-1", examinationId: "exam-3", obtainedMarks: 65, totalMarks: 80, grade: "A", status: "pass" },
  { id: "result-4", studentId: "student-2", examinationId: "exam-3", obtainedMarks: 55, totalMarks: 80, grade: "B+", status: "pass" },
  { id: "result-5", studentId: "student-3", examinationId: "exam-3", obtainedMarks: 24, totalMarks: 80, grade: "D", status: "fail" },
];

export const announcements: Announcement[] = [
  { id: "announcement-1", title: "December Revision Schedule", content: "Revision classes for all science batches will begin from December 8. Please check your updated timetable and bring the revision workbook.", audience: "all", status: "published", createdAt: "2026-12-01T09:30:00Z", author: "Aarav Sharma" },
  { id: "announcement-2", title: "JEE Mock Test on Sunday", content: "A full-syllabus JEE mock test will be conducted on Sunday at 9:00 AM. Reporting time is 8:30 AM.", audience: "batch", batchId: "batch-1", status: "published", createdAt: "2026-11-30T14:00:00Z", author: "Neha Verma" },
  { id: "announcement-3", title: "Parent-Teacher Meeting", content: "The monthly parent-teacher meeting is scheduled for December 20. Parents can book slots through the front desk.", audience: "students", status: "published", createdAt: "2026-11-28T11:15:00Z", author: "Aarav Sharma" },
  { id: "announcement-4", title: "Staff Development Workshop", content: "A workshop on digital assessment tools is planned for next month. Draft agenda is available for review.", audience: "teachers", status: "draft", createdAt: "2026-11-25T10:00:00Z", author: "Aarav Sharma" },
];

export const revenueByMonth = [
  { month: "Jul", revenue: 420000, expenses: 210000 },
  { month: "Aug", revenue: 515000, expenses: 225000 },
  { month: "Sep", revenue: 478000, expenses: 218000 },
  { month: "Oct", revenue: 625000, expenses: 245000 },
  { month: "Nov", revenue: 588000, expenses: 238000 },
  { month: "Dec", revenue: 674000, expenses: 252000 },
];

export const admissionGrowth = [
  { month: "Jul", students: 8 },
  { month: "Aug", students: 14 },
  { month: "Sep", students: 11 },
  { month: "Oct", students: 19 },
  { month: "Nov", students: 24 },
  { month: "Dec", students: 28 },
];

export const attendanceOverview = [
  { day: "Mon", present: 86, absent: 8, late: 6 },
  { day: "Tue", present: 89, absent: 6, late: 5 },
  { day: "Wed", present: 84, absent: 10, late: 6 },
  { day: "Thu", present: 91, absent: 5, late: 4 },
  { day: "Fri", present: 88, absent: 7, late: 5 },
  { day: "Sat", present: 82, absent: 12, late: 6 },
];

export function getCourse(id: string) {
  return courses.find((course) => course.id === id);
}

export function getBatch(id: string) {
  return batches.find((batch) => batch.id === id);
}

export function getTeacher(id: string) {
  return teachers.find((teacher) => teacher.id === id);
}

export function getStudent(id: string) {
  return students.find((student) => student.id === id);
}

export function getCourseName(id: string) {
  return getCourse(id)?.name ?? "Unknown course";
}

export function getBatchName(id: string) {
  return getBatch(id)?.name ?? "Unknown batch";
}

export function getTeacherName(id: string) {
  return getTeacher(id)?.name ?? "Unknown teacher";
}

export function getStudentName(id: string) {
  return getStudent(id)?.fullName ?? "Unknown student";
}
