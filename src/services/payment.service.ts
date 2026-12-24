import { api } from "@/lib/api";
import type { ApiResponse, Paginated, Payment } from "@/types";

export async function getMyPayments() {
  return api<ApiResponse<{ payments: Payment[] }>>("/payments/my");
}

export async function getAdminPayments(params?: {
  status?: string;
  page?: string;
  limit?: string;
}) {
  return api<ApiResponse<Paginated<Payment>>>("/admin/payments", {
    query: params,
  });
}
