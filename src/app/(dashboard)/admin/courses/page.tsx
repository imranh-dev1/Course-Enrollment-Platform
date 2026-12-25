"use client";

import { useQuery } from "@tanstack/react-query";
import { GraduationCap, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Pagination } from "@/components/dashboard/pagination";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { TableSkeleton } from "@/components/shared/skeleton";
import { TableShell } from "@/components/shared/table-shell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { getErrorMessage } from "@/lib/error-message";
import { formatCurrency } from "@/lib/format";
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
    <div className="space-y-6">
      <PageHeader
        title="All Courses"
        description="Review courses across all instructors."
      />

      <div className="surface grid gap-4 p-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="admin-course-search">Search</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="admin-course-search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title or description..."
              className="pl-9"
            />
          </div>
        </div>
        <div>
          <Label htmlFor="admin-course-status">Status</Label>
          <Select
            id="admin-course-status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </Select>
        </div>
        <p className="self-end pb-2.5 text-sm text-muted-foreground">
          {meta?.total ?? 0} courses
        </p>
      </div>

      {coursesQuery.isLoading ? (
        <TableSkeleton rows={6} />
      ) : coursesQuery.isError ? (
        <ErrorState
          message={getErrorMessage(
            coursesQuery.error,
            "Failed to load courses.",
          )}
          onRetry={() => void coursesQuery.refetch()}
        />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No courses found"
          description="Try changing your search or status filter."
        />
      ) : (
        <TableShell>
          <thead>
            <tr>
              <th className="table-head">Title</th>
              <th className="table-head">Instructor</th>
              <th className="table-head">Category</th>
              <th className="table-head">Price</th>
              <th className="table-head">Status</th>
              <th className="table-head">Lessons</th>
              <th className="table-head">Enrollments</th>
              <th className="table-head">View</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((course) => (
              <tr
                key={course.id}
                className="border-b border-border last:border-b-0 hover:bg-muted/30"
              >
                <td className="table-cell font-medium">{course.title}</td>
                <td className="table-cell text-muted-foreground">
                  {course.instructor?.name ?? "-"}
                </td>
                <td className="table-cell text-muted-foreground">
                  {course.category?.name ?? "-"}
                </td>
                <td className="table-cell">{formatCurrency(course.price)}</td>
                <td className="table-cell">
                  <StatusBadge status={course.status} />
                </td>
                <td className="table-cell">{course._count?.lessons ?? 0}</td>
                <td className="table-cell">
                  {course._count?.enrollments ?? 0}
                </td>
                <td className="table-cell">
                  {course.status === "PUBLISHED" ? (
                    <Link
                      href={`/courses/${course.id}`}
                      className="font-medium text-primary hover:underline"
                    >
                      Open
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

      <Pagination meta={meta} onPageChange={setPage} />
    </div>
  );
}
