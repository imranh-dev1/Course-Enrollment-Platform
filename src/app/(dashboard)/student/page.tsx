"use client";

import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  CheckCircle2,
  CreditCard,
  GraduationCap,
} from "lucide-react";
import Link from "next/link";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatsSkeleton, TableSkeleton } from "@/components/shared/skeleton";
import { TableShell } from "@/components/shared/table-shell";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/error-message";
import { formatCurrency } from "@/lib/format";
import { getStudentStats } from "@/services/dashboard.service";
import { getMyEnrollments } from "@/services/enrollment.service";

export default function StudentDashboardPage() {
  const statsQuery = useQuery({
    queryKey: ["dashboard", "student"],
    queryFn: getStudentStats,
  });

  const enrollmentsQuery = useQuery({
    queryKey: ["enrollments", "my"],
    queryFn: getMyEnrollments,
  });

  const stats = statsQuery.data?.data.stats;
  const recentEnrollments = (
    enrollmentsQuery.data?.data.enrollments ?? []
  ).slice(0, 5);

  return (
    <div className="space-y-7">
      <PageHeader
        title="Student Dashboard"
        description="Track your enrollments, payments, and learning activity."
        action={
          <Link href="/courses">
            <Button>
              <BookOpen className="size-4" aria-hidden="true" />
              Browse Courses
            </Button>
          </Link>
        }
      />

      {statsQuery.isLoading ? (
        <StatsSkeleton />
      ) : statsQuery.isError ? (
        <ErrorState
          message={getErrorMessage(statsQuery.error, "Failed to load stats.")}
          onRetry={() => void statsQuery.refetch()}
        />
      ) : stats ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total enrollments"
            value={stats.enrollments.total}
            icon={BookOpen}
          />
          <StatCard
            label="Paid enrollments"
            value={stats.enrollments.paid}
            icon={CheckCircle2}
          />
          <StatCard
            label="Completed"
            value={stats.enrollments.completed}
            icon={GraduationCap}
          />
          <StatCard
            label="Successful payments"
            value={stats.payments.successful}
            icon={CreditCard}
          />
        </div>
      ) : null}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight">
            Recent enrollments
          </h2>
          <Link
            href="/student/enrollments"
            className="text-sm font-medium text-primary hover:underline"
          >
            View all
          </Link>
        </div>

        {enrollmentsQuery.isLoading ? (
          <TableSkeleton rows={4} />
        ) : enrollmentsQuery.isError ? (
          <ErrorState
            message={getErrorMessage(
              enrollmentsQuery.error,
              "Failed to load enrollments.",
            )}
            onRetry={() => void enrollmentsQuery.refetch()}
          />
        ) : recentEnrollments.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No enrollments yet"
            description="Explore the course catalog and enroll in your first course."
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
                <th className="table-head">Price</th>
                <th className="table-head">Enrollment</th>
                <th className="table-head">Payment</th>
              </tr>
            </thead>
            <tbody>
              {recentEnrollments.map((enrollment) => (
                <tr
                  key={enrollment.id}
                  className="border-b border-border last:border-b-0 hover:bg-muted/30"
                >
                  <td className="table-cell font-medium">
                    {enrollment.course?.title ?? "Course"}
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
                </tr>
              ))}
            </tbody>
          </TableShell>
        )}
      </section>
    </div>
  );
}
