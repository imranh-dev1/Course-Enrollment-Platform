"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen } from "lucide-react";
import { useState } from "react";
import { Pagination } from "@/components/dashboard/pagination";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { TableSkeleton } from "@/components/shared/skeleton";
import { TableShell } from "@/components/shared/table-shell";
import { useToast } from "@/components/shared/toast";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { getErrorMessage } from "@/lib/error-message";
import { formatCurrency, formatDate } from "@/lib/format";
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
  const { success, error: showError } = useToast();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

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
    onSuccess: (_res, { nextStatus }) => {
      success(`Enrollment status updated to ${nextStatus}.`);
      void queryClient.invalidateQueries({
        queryKey: ["admin", "enrollments"],
      });
      void queryClient.invalidateQueries({ queryKey: ["dashboard", "admin"] });
    },
    onError: (error) =>
      showError(getErrorMessage(error, "Could not update status.")),
  });

  const enrollments = enrollmentsQuery.data?.data.items ?? [];
  const meta = enrollmentsQuery.data?.data.meta;

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Enrollments"
        description="Monitor enrollment status across the platform."
      />

      <div className="surface flex flex-wrap items-end gap-4 p-4">
        <div>
          <Label htmlFor="admin-enrollment-status">Filter by status</Label>
          <Select
            id="admin-enrollment-status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="w-48"
          >
            <option value="">All statuses</option>
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>
        <p className="pb-2.5 text-sm text-muted-foreground">
          {meta?.total ?? 0} enrollments
        </p>
      </div>

      {enrollmentsQuery.isLoading ? (
        <TableSkeleton rows={6} />
      ) : enrollmentsQuery.isError ? (
        <ErrorState
          message={getErrorMessage(
            enrollmentsQuery.error,
            "Failed to load enrollments.",
          )}
          onRetry={() => void enrollmentsQuery.refetch()}
        />
      ) : enrollments.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No enrollments found"
          description="Try changing your status filter."
        />
      ) : (
        <TableShell>
          <thead>
            <tr>
              <th className="table-head">Student</th>
              <th className="table-head">Course</th>
              <th className="table-head">Enrollment</th>
              <th className="table-head">Payment</th>
              <th className="table-head">Amount</th>
              <th className="table-head">Date</th>
              <th className="table-head">Update status</th>
            </tr>
          </thead>
          <tbody>
            {enrollments.map((enrollment) => (
              <tr
                key={enrollment.id}
                className="border-b border-border last:border-b-0 hover:bg-muted/30"
              >
                <td className="table-cell font-medium">
                  {enrollment.student?.name ?? "Student"}
                </td>
                <td className="table-cell text-muted-foreground">
                  {enrollment.course?.title ?? "Course"}
                </td>
                <td className="table-cell">
                  <StatusBadge status={enrollment.status} />
                </td>
                <td className="table-cell">
                  {enrollment.payment ? (
                    <StatusBadge status={enrollment.payment.status} />
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </td>
                <td className="table-cell">
                  {enrollment.payment
                    ? formatCurrency(enrollment.payment.amount)
                    : "-"}
                </td>
                <td className="table-cell text-muted-foreground">
                  {formatDate(enrollment.createdAt)}
                </td>
                <td className="table-cell">
                  <Select
                    aria-label={`Status for enrollment ${enrollment.id}`}
                    value={enrollment.status}
                    disabled={statusMutation.isPending}
                    onChange={(e) =>
                      statusMutation.mutate({
                        id: enrollment.id,
                        nextStatus: e.target.value as Enrollment["status"],
                      })
                    }
                    className="h-8 w-36 text-xs"
                  >
                    {statuses.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </Select>
                </td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      )}

      <Pagination meta={meta} onPageChange={setPage} />
    </div>
  );
}
