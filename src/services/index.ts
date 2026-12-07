import { apiClient } from "./api";
import { announcements, courses, institute, payments, students, teachers } from "@/lib/mock-data";
import type { Announcement, Course, Institute, Payment, Student, Teacher } from "@/types";

const useMock = process.env.NEXT_PUBLIC_USE_MOCK !== "false";
const wait = (ms = 150) => new Promise((resolve) => setTimeout(resolve, ms));

export const studentService = {
  async list() {
    if (useMock) { await wait(); return students; }
    return (await apiClient<Student[]>("/students")).data;
  },
  async get(id: string) {
    if (useMock) { await wait(); return students.find((student) => student.id === id) ?? null; }
    return (await apiClient<Student>(`/students/${id}`)).data;
  },
  async create(payload: Omit<Student, "id">) {
    if (useMock) { await wait(); return { ...payload, id: `student-${Date.now()}` }; }
    return (await apiClient<Student>("/students", { method: "POST", body: JSON.stringify(payload) })).data;
  },
  async update(id: string, payload: Partial<Student>) {
    if (useMock) { await wait(); return { ...students.find((student) => student.id === id), ...payload, id } as Student; }
    return (await apiClient<Student>(`/students/${id}`, { method: "PATCH", body: JSON.stringify(payload) })).data;
  },
  async remove(id: string) {
    if (useMock) { await wait(); return { success: true }; }
    return (await apiClient<{ success: boolean }>(`/students/${id}`, { method: "DELETE" })).data;
  },
};

export const teacherService = {
  async list() {
    if (useMock) { await wait(); return teachers; }
    return (await apiClient<Teacher[]>("/teachers")).data;
  },
  async create(payload: Omit<Teacher, "id">) {
    if (useMock) { await wait(); return { ...payload, id: `teacher-${Date.now()}` }; }
    return (await apiClient<Teacher>("/teachers", { method: "POST", body: JSON.stringify(payload) })).data;
  },
};

export const courseService = {
  async list() {
    if (useMock) { await wait(); return courses; }
    return (await apiClient<Course[]>("/courses")).data;
  },
};

export const paymentService = {
  async list() {
    if (useMock) { await wait(); return payments; }
    return (await apiClient<Payment[]>("/payments")).data;
  },
};

export const announcementService = {
  async list() {
    if (useMock) { await wait(); return announcements; }
    return (await apiClient<Announcement[]>("/announcements")).data;
  },
};

export const instituteService = {
  async get() {
    if (useMock) { await wait(); return institute; }
    return (await apiClient<Institute>("/institute")).data;
  },
};
