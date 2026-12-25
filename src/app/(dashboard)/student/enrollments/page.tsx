"use client";

import { useQuery } from "@tanstack/react-query";
import { BookOpen } from "lucide-react";
import Link from "next/link";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { TableSkeleton } from "@/components/shared/skeleton";
import { TableShell } from "@/components/shared/table-shell";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/error-message";
import { formatCurrency, formatDate } from "@/lib/format";
import { getMyEnrollments } from "@/services/enrollment.service";

export default function StudentEnrollmentsPage() {
  const enrollmentsQuery = useQuery({
    queryKey: ["enrollments", "my"],
    queryFn: getMyEnrollments,
  });

  const enrollments = enrollmentsQuery.data?.data.enrollments ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Enrollments"
        description="Enrollment becomes PAID only after Stripe confirms your payment."
      />

      {enrollmentsQuery.isLoading ? (
        <TableSkeleton rows={5} />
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
          title="No enrollments yet"
          description="Browse published courses to enroll in your first one."
          action={
            <Link href="/courses">
              <Button size="sm">Browse Courses</Button>
            </Link>
          }
        />
      ) : (
        <TableShell>
          <thead>
            <tr>
              <th className="table-head">Course</th>
              <th className="table-head">Instructor</th>
              <th className="table-head">Price</th>
              <th className="table-head">Status</th>
              <th className="table-head">Payment</th>
              <th className="table-head">Enrolled</th>
              <th className="table-head">Action</th>
            </tr>
          </thead>
          <tbody>
            {enrollments.map((enrollment) => (
              <tr
                key={enrollment.id}
                className="border-b border-border last:border-b-0 hover:bg-muted/30"
              >
                <td className="table-cell font-medium">
                  <Link
                    href={`/courses/${enrollment.courseId}`}
                    className="hover:text-primary hover:underline"
                  >
                    {enrollment.course?.title ?? "Course"}
                  </Link>
                </td>
                <td className="table-cell text-muted-foreground">
                  {enrollment.course?.instructor?.name ?? "-"}
                </td>
                <td className="table-cell">
                  {formatCurrency(enrollment.course?.price)}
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
                <td className="table-cell text-muted-foreground">
                  {formatDate(enrollment.createdAt)}
                </td>
                <td className="table-cell">
                  {enrollment.status === "PENDING" ? (
                    <Link
                      href={`/courses/${enrollment.courseId}`}
                      className="font-medium text-primary hover:underline"
                    >
                      Complete payment
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      )}
    </div>
  );
}
