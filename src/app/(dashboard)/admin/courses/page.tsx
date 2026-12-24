"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Pagination } from "@/components/dashboard/pagination";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageLoading } from "@/components/shared/page-loading";
import { getErrorMessage } from "@/lib/error-message";
import { getAdminCourses } from "@/services/admin.service";

export default function AdminCoursesPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const coursesQuery = useQuery({
    queryKey: ["admin", "courses", { search, status, page }],
    queryFn: () =>
      getAdminCourses({
        search: search || undefined,
        status: status || undefined,
        page: String(page),
        limit: "10",
      }),
  });

  const courses = coursesQuery.data?.data.items ?? [];
  const meta = coursesQuery.data?.data.meta;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">All Courses</h1>
        <p className="mt-1 text-slate-600">
          Review courses across all instructors.
        </p>
      </div>

      <div className="grid gap-3 rounded-xl border bg-white p-4 shadow-sm sm:grid-cols-3">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search title or description..."
          className="rounded-md border px-3 py-2 text-sm outline-none focus:border-teal-500"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-md border px-3 py-2 text-sm outline-none focus:border-teal-500"
        >
          <option value="">All statuses</option>
          <option value="DRAFT">DRAFT</option>
          <option value="PUBLISHED">PUBLISHED</option>
          <option value="ARCHIVED">ARCHIVED</option>
        </select>
        <p className="self-center text-sm text-slate-500">
          {meta?.total ?? 0} courses
        </p>
      </div>

      {coursesQuery.isLoading ? (
        <PageLoading message="Loading courses..." />
      ) : null}
      {coursesQuery.isError ? (
        <ErrorState
          message={getErrorMessage(
            coursesQuery.error,
            "Failed to load courses.",
          )}
        />
      ) : courses.length === 0 ? (
        <EmptyState
          title="No courses found"
          description="Try changing your search or filter."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Instructor</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Lessons</th>
                <th className="px-4 py-3">Enrollments</th>
                <th className="px-4 py-3">View</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id} className="border-b last:border-b-0">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {course.title}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {course.instructor?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {course.category?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    ${Number(course.price).toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={course.status} />
                  </td>
                  <td className="px-4 py-3">{course._count?.lessons ?? 0}</td>
                  <td className="px-4 py-3">
                    {course._count?.enrollments ?? 0}
                  </td>
                  <td className="px-4 py-3">
                    {course.status === "PUBLISHED" ? (
                      <Link
                        href={`/courses/${course.id}`}
                        className="text-teal-700 hover:underline"
                      >
                        Open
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

      <Pagination meta={meta} onPageChange={setPage} />
    </div>
  );
}
