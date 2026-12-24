import { api } from "@/lib/api";
import type { ApiResponse, Enrollment, Paginated } from "@/types";

export async function getMyEnrollments() {
  return api<ApiResponse<{ enrollments: Enrollment[] }>>("/enrollments/my");
}

export async function getInstructorEnrollments() {
  return api<ApiResponse<{ enrollments: Enrollment[] }>>(
    "/enrollments/instructor",
  );
}

export async function getAdminEnrollments(params?: {
  status?: string;
  page?: string;
  limit?: string;
}) {
  return api<ApiResponse<Paginated<Enrollment>>>("/admin/enrollments", {
    query: params,
  });
}

export async function updateEnrollmentStatus(
  id: string,
  status: Enrollment["status"],
) {
  return api<ApiResponse<{ enrollment: Enrollment }>>(
    `/enrollments/${id}/status`,
    {
      method: "PATCH",
      body: { status },
    },
  );
}
