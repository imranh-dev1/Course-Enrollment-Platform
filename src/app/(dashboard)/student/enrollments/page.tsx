"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageLoading } from "@/components/shared/page-loading";
import { getErrorMessage } from "@/lib/error-message";
import { getMyEnrollments } from "@/services/enrollment.service";

export default function StudentEnrollmentsPage() {
  const enrollmentsQuery = useQuery({
    queryKey: ["enrollments", "my"],
    queryFn: getMyEnrollments,
  });

  const enrollments = enrollmentsQuery.data?.data.enrollments ?? [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Enrollments</h1>
        <p className="mt-1 text-slate-600">
          Enrollment becomes PAID only after Stripe confirms your payment.
        </p>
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
          title="No enrollments yet"
          description="Browse published courses to enroll."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Instructor</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Enrolled</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((enrollment) => (
                <tr key={enrollment.id} className="border-b last:border-b-0">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    <Link
                      href={`/courses/${enrollment.courseId}`}
                      className="hover:underline"
                    >
                      {enrollment.course?.title ?? "Course"}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {enrollment.course?.instructor?.name ?? "—"}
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
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(enrollment.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    {enrollment.status === "PENDING" ? (
                      <Link
                        href={`/courses/${enrollment.courseId}`}
                        className="text-sm font-medium text-teal-700 hover:underline"
                      >
                        Complete payment
                      </Link>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
