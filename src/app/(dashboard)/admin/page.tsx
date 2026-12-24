"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { StatCard } from "@/components/dashboard/stat-card";
import { ErrorState } from "@/components/shared/error-state";
import { PageLoading } from "@/components/shared/page-loading";
import { getErrorMessage } from "@/lib/error-message";
import { getAdminStats } from "@/services/dashboard.service";

export default function AdminDashboardPage() {
  const statsQuery = useQuery({
    queryKey: ["dashboard", "admin"],
    queryFn: getAdminStats,
  });

  const stats = statsQuery.data?.data.stats;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="mt-1 text-slate-600">
          Platform-wide users, courses, enrollments, and payments.
        </p>
      </div>

      {statsQuery.isLoading ? (
        <PageLoading message="Loading platform stats..." />
      ) : null}
      {statsQuery.isError ? (
        <ErrorState
          message={getErrorMessage(statsQuery.error, "Failed to load stats.")}
        />
      ) : stats ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Users"
              value={stats.users.total}
              hint={`${stats.users.students} students · ${stats.users.instructors} instructors · ${stats.users.admins} admins`}
            />
            <StatCard
              label="Courses"
              value={stats.courses.total}
              hint={`${stats.courses.published} published`}
            />
            <StatCard
              label="Enrollments"
              value={stats.enrollments.total}
              hint={`${stats.enrollments.pending} pending · ${stats.enrollments.paid} paid`}
            />
            <StatCard
              label="Revenue"
              value={`$${Number(stats.payments.revenue).toFixed(2)}`}
              hint={`${stats.payments.successful} successful payments`}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/admin/users"
              className="rounded-xl border bg-white p-5 shadow-sm hover:border-teal-500"
            >
              <p className="font-semibold text-slate-900">Manage Users</p>
              <p className="mt-1 text-sm text-slate-500">
                {stats.users.blocked} blocked accounts · change roles or block
                access
              </p>
            </Link>
            <Link
              href="/admin/courses"
              className="rounded-xl border bg-white p-5 shadow-sm hover:border-teal-500"
            >
              <p className="font-semibold text-slate-900">All Courses</p>
              <p className="mt-1 text-sm text-slate-500">
                Review published and draft courses
              </p>
            </Link>
            <Link
              href="/admin/enrollments"
              className="rounded-xl border bg-white p-5 shadow-sm hover:border-teal-500"
            >
              <p className="font-semibold text-slate-900">All Enrollments</p>
              <p className="mt-1 text-sm text-slate-500">
                Track and update enrollment statuses
              </p>
            </Link>
            <Link
              href="/admin/payments"
              className="rounded-xl border bg-white p-5 shadow-sm hover:border-teal-500"
            >
              <p className="font-semibold text-slate-900">All Payments</p>
              <p className="mt-1 text-sm text-slate-500">
                {stats.payments.total} total payment records
              </p>
            </Link>
          </div>
        </>
      ) : null}
    </div>
  );
}
