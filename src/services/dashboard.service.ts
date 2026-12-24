import { api } from "@/lib/api";
import type { ApiResponse } from "@/types";

export type StudentStats = {
  enrollments: { total: number; paid: number; completed: number };
  payments: { total: number; successful: number };
};

export type InstructorStats = {
  courses: { total: number; published: number };
  lessons: { total: number };
  enrollments: { total: number; paid: number };
  revenue: string | number;
};

export type AdminStats = {
  users: {
    total: number;
    students: number;
    instructors: number;
    admins: number;
    blocked: number;
  };
  courses: { total: number; published: number };
  enrollments: { total: number; pending: number; paid: number };
  payments: { total: number; successful: number; revenue: string | number };
};

export async function getStudentStats() {
  return api<ApiResponse<{ stats: StudentStats }>>("/dashboard/student");
}

export async function getInstructorStats() {
  return api<ApiResponse<{ stats: InstructorStats }>>("/dashboard/instructor");
}

export async function getAdminStats() {
  return api<ApiResponse<{ stats: AdminStats }>>("/dashboard/admin");
}
