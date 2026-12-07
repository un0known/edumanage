import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  remember: z.boolean().optional(),
});

export const registerSchema = z
  .object({
    instituteName: z.string().min(2, "Institute name is required"),
    ownerName: z.string().min(2, "Owner name is required"),
    email: z.string().email("Enter a valid email address"),
    phone: z.string().min(10, "Enter a valid phone number"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const studentSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().min(10, "Enter a valid phone number"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["male", "female", "other"]),
  address: z.string().min(3, "Address is required"),
  parentName: z.string().min(2, "Parent name is required"),
  parentPhone: z.string().min(10, "Enter a valid phone number"),
  courseId: z.string().min(1, "Select a course"),
  batchId: z.string().min(1, "Select a batch"),
  admissionDate: z.string().min(1, "Admission date is required"),
  status: z.enum(["active", "inactive"]),
});

export const teacherSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().min(10, "Enter a valid phone number"),
  qualification: z.string().min(2, "Qualification is required"),
  experience: z.coerce.number().min(0),
  subjects: z.string().min(1, "Add at least one subject"),
  assignedBatches: z.string().optional(),
  joiningDate: z.string().min(1, "Joining date is required"),
  salary: z.coerce.number().min(0),
  status: z.enum(["active", "inactive"]),
});

export const courseSchema = z.object({
  name: z.string().min(2, "Course name is required"),
  code: z.string().min(2, "Course code is required"),
  duration: z.string().min(1, "Duration is required"),
  fees: z.coerce.number().min(0),
  description: z.string().min(5, "Description is required"),
  teacherIds: z.array(z.string()).optional(),
  status: z.enum(["active", "inactive"]),
});

export const batchSchema = z.object({
  name: z.string().min(2, "Batch name is required"),
  courseId: z.string().min(1, "Select a course"),
  teacherId: z.string().min(1, "Select a teacher"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  maxStudents: z.coerce.number().min(1, "Capacity must be at least 1"),
  status: z.enum(["active", "upcoming", "completed"]),
});

export const announcementSchema = z.object({
  title: z.string().min(2, "Title is required"),
  content: z.string().min(5, "Content is required"),
  audience: z.enum(["all", "students", "teachers", "batch"]),
  status: z.enum(["published", "draft"]),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type StudentInput = z.infer<typeof studentSchema>;
export type TeacherInput = z.infer<typeof teacherSchema>;
export type CourseInput = z.infer<typeof courseSchema>;
export type BatchInput = z.infer<typeof batchSchema>;
export type AnnouncementInput = z.infer<typeof announcementSchema>;
