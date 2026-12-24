"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pagination } from "@/components/dashboard/pagination";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageLoading } from "@/components/shared/page-loading";
import { getErrorMessage } from "@/lib/error-message";
import {
  getAdminEnrollments,
  updateEnrollmentStatus,
} from "@/services/enrollment.service";
import type { Enrollment } from "@/types";

const statuses: Enrollment["status"][] = [
  "PENDING",
  "PAID",
  "APPROVED",
  "COMPLETED",
  "CANCELLED",
];

export default function AdminEnrollmentsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState<string | null>(null);

  const enrollmentsQuery = useQuery({
    queryKey: ["admin", "enrollments", { status, page }],
    queryFn: () =>
      getAdminEnrollments({
        status: status || undefined,
        page: String(page),
        limit: "10",
      }),
  });

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      nextStatus,
    }: {
      id: string;
      nextStatus: Enrollment["status"];
    }) => updateEnrollmentStatus(id, nextStatus),
    onSuccess: () => {
      setActionError(null);
      void queryClient.invalidateQueries({
        queryKey: ["admin", "enrollments"],
      });
      void queryClient.invalidateQueries({ queryKey: ["dashboard", "admin"] });
    },
    onError: (error) =>
      setActionError(getErrorMessage(error, "Could not update status.")),
  });

  const enrollments = enrollmentsQuery.data?.data.items ?? [];
  const meta = enrollmentsQuery.data?.data.meta;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">All Enrollments</h1>
        <p className="mt-1 text-slate-600">
          Monitor enrollment status across the platform.
        </p>
      </div>

      {actionError ? <ErrorState message={actionError} /> : null}

      <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-white p-4 shadow-sm">
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-md border px-3 py-2 text-sm outline-none focus:border-teal-500"
        >
          <option value="">All statuses</option>
          {statuses.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <p className="text-sm text-slate-500">{meta?.total ?? 0} enrollments</p>
      </div>

      {enrollmentsQuery.isLoading ? (
        <PageLoading message="Loading enrollments..." />
      ) : null}
      {enrollmentsQuery.isError ? (
        <ErrorState
          message={getErrorMessage(
            enrollmentsQuery.error,
            "Failed to load enrollments.",
          )}
        />
      ) : enrollments.length === 0 ? (
        <EmptyState
          title="No enrollments found"
          description="Try changing your filter."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Enrollment</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Update status</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((enrollment) => (
                <tr key={enrollment.id} className="border-b last:border-b-0">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {enrollment.student?.name ?? "Student"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {enrollment.course?.title ?? "Course"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={enrollment.status} />
                  </td>
                  <td className="px-4 py-3">
                    {enrollment.payment ? (
                      <StatusBadge status={enrollment.payment.status} />
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {enrollment.payment
                      ? `$${Number(enrollment.payment.amount).toFixed(2)}`
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(enrollment.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={enrollment.status}
                      disabled={statusMutation.isPending}
                      onChange={(e) =>
                        statusMutation.mutate({
                          id: enrollment.id,
                          nextStatus: e.target.value as Enrollment["status"],
                        })
                      }
                      className="rounded-md border px-2 py-1 text-sm disabled:opacity-50"
                    >
                      {statuses.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination meta={meta} onPageChange={setPage} />
    </div>
  );
}
