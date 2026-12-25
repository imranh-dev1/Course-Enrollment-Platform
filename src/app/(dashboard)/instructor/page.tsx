"use client";

import { useQuery } from "@tanstack/react-query";
import { BookOpen, DollarSign, GraduationCap, PlayCircle } from "lucide-react";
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
import { getInstructorStats } from "@/services/dashboard.service";
import { getInstructorEnrollments } from "@/services/enrollment.service";

export default function InstructorDashboardPage() {
  const statsQuery = useQuery({
    queryKey: ["dashboard", "instructor"],
    queryFn: getInstructorStats,
  });

  const enrollmentsQuery = useQuery({
    queryKey: ["enrollments", "instructor"],
    queryFn: getInstructorEnrollments,
  });

  const stats = statsQuery.data?.data.stats;
  const recentEnrollments = (
    enrollmentsQuery.data?.data.enrollments ?? []
  ).slice(0, 5);

  return (
    <div className="space-y-7">
      <PageHeader
        title="Instructor Dashboard"
        description="Manage your courses, lessons, and student enrollments."
        action={
          <Link href="/instructor/courses">
            <Button>
              <GraduationCap className="size-4" aria-hidden="true" />
              Manage Courses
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
            label="Courses"
            value={stats.courses.total}
            hint={`${stats.courses.published} published`}
            icon={GraduationCap}
          />
          <StatCard
            label="Lessons"
            value={stats.lessons.total}
            icon={PlayCircle}
          />
          <StatCard
            label="Enrollments"
            value={stats.enrollments.total}
            hint={`${stats.enrollments.paid} paid`}
            icon={BookOpen}
          />
          <StatCard
            label="Revenue"
            value={formatCurrency(stats.revenue)}
            hint="Successful payments"
            icon={DollarSign}
          />
        </div>
      ) : null}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight">
            Recent enrollments
          </h2>
          <Link
            href="/instructor/courses"
            className="text-sm font-medium text-primary hover:underline"
          >
            Go to courses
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
            description="Publish a course to start receiving student enrollments."
          />
        ) : (
          <TableShell>
            <thead>
              <tr>
                <th className="table-head">Student</th>
                <th className="table-head">Course</th>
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
                </tr>
              ))}
            </tbody>
          </TableShell>
        )}
      </section>
    </div>
  );
}
