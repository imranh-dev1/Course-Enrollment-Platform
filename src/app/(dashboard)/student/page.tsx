"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageLoading } from "@/components/shared/page-loading";
import { getErrorMessage } from "@/lib/error-message";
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Student Dashboard
          </h1>
          <p className="mt-1 text-slate-600">
            Track your enrollments and payments.
          </p>
        </div>
        <Link
          href="/courses"
          className="rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
        >
          Browse Courses
        </Link>
      </div>

      {statsQuery.isLoading ? (
        <PageLoading message="Loading your stats..." />
      ) : null}
      {statsQuery.isError ? (
        <ErrorState
          message={getErrorMessage(statsQuery.error, "Failed to load stats.")}
        />
      ) : stats ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total enrollments" value={stats.enrollments.total} />
          <StatCard label="Paid enrollments" value={stats.enrollments.paid} />
          <StatCard label="Completed" value={stats.enrollments.completed} />
          <StatCard
            label="Successful payments"
            value={stats.payments.successful}
          />
        </div>
      ) : null}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Recent enrollments
          </h2>
          <Link
            href="/student/enrollments"
            className="text-sm font-medium text-teal-700 hover:underline"
          >
            View all
          </Link>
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
        ) : recentEnrollments.length === 0 ? (
          <EmptyState
            title="No enrollments yet"
            description="Explore the course catalog and enroll in your first course."
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Enrollment</th>
                  <th className="px-4 py-3">Payment</th>
                </tr>
              </thead>
              <tbody>
                {recentEnrollments.map((enrollment) => (
                  <tr key={enrollment.id} className="border-b last:border-b-0">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {enrollment.course?.title ?? "Course"}
                    </td>
                    <td className="px-4 py-3">
                      ${Number(enrollment.course?.price ?? 0).toFixed(2)}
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
