import { api } from "@/lib/api";
import type { ApiResponse, Course, Paginated, Role, User } from "@/types";

export type AdminUserListParams = {
  search?: string;
  role?: Role;
  page?: string;
  limit?: string;
};

export type AdminCourseListParams = {
  search?: string;
  status?: string;
  page?: string;
  limit?: string;
};

export async function getAdminUsers(params: AdminUserListParams = {}) {
  return api<ApiResponse<Paginated<User>>>("/admin/users", { query: params });
}

export async function updateUserRole(userId: string, role: Role) {
  return api<ApiResponse<{ user: User }>>(`/admin/users/${userId}/role`, {
    method: "PATCH",
    body: { role },
  });
}

export async function updateUserBlock(userId: string, isBlocked: boolean) {
  return api<ApiResponse<{ user: User }>>(`/admin/users/${userId}/block`, {
    method: "PATCH",
    body: { isBlocked },
  });
}

export async function getAdminCourses(params: AdminCourseListParams = {}) {
  return api<ApiResponse<Paginated<Course>>>("/admin/courses", {
    query: params,
  });
}
