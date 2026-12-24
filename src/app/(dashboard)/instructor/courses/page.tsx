"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Pagination } from "@/components/dashboard/pagination";
import { StatusBadge } from "@/components/dashboard/status-badge";
import {
  CourseForm,
  type CourseFormValues,
} from "@/components/forms/course-form";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageLoading } from "@/components/shared/page-loading";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/error-message";
import {
  type CourseInput,
  createCourse,
  deleteCourse,
  getMyCourses,
  updateCourse,
} from "@/services/course.service";
import type { Course } from "@/types";

export default function InstructorCoursesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const coursesQuery = useQuery({
    queryKey: ["courses", "mine", { search, page }],
    queryFn: () =>
      getMyCourses({
        search: search || undefined,
        page: String(page),
        limit: "10",
      }),
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["courses"] });
    void queryClient.invalidateQueries({
      queryKey: ["dashboard", "instructor"],
    });
  };

  const saveMutation = useMutation({
    mutationFn: ({ id, values }: { id?: string; values: CourseFormValues }) => {
      const input: CourseInput = {
        title: values.title,
        description: values.description,
        price: values.price,
        categoryId: values.categoryId,
        thumbnailUrl: values.thumbnailUrl || undefined,
        status: values.status,
      };
      return id ? updateCourse(id, input) : createCourse(input);
    },
    onSuccess: () => {
      setFormError(null);
      setShowForm(false);
      setEditingCourse(null);
      refresh();
    },
    onError: (error) =>
      setFormError(getErrorMessage(error, "Could not save course.")),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteCourse(id),
    onSuccess: () => {
      setActionError(null);
      refresh();
    },
    onError: (error) =>
      setActionError(getErrorMessage(error, "Could not delete course.")),
  });

  const courses = coursesQuery.data?.data.items ?? [];
  const meta = coursesQuery.data?.data.meta;

  const openCreate = () => {
    setEditingCourse(null);
    setFormError(null);
    setShowForm(true);
  };

  const openEdit = (course: Course) => {
    setEditingCourse(course);
    setFormError(null);
    setShowForm(true);
  };

  const handleDelete = (course: Course) => {
    if (!window.confirm(`Delete "${course.title}"? This cannot be undone.`))
      return;
    deleteMutation.mutate(course.id);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Courses</h1>
          <p className="mt-1 text-slate-600">
            Create, edit, publish, and manage lessons for your courses.
          </p>
        </div>
        <Button onClick={openCreate}>New Course</Button>
      </div>

      {actionError ? <ErrorState message={actionError} /> : null}

      {showForm ? (
        <CourseForm
          initialValues={editingCourse ?? undefined}
          isSubmitting={saveMutation.isPending}
          errorMessage={formError}
          onSubmit={async (values) => {
            await saveMutation.mutateAsync({ id: editingCourse?.id, values });
          }}
          onCancel={() => {
            setShowForm(false);
            setEditingCourse(null);
            setFormError(null);
          }}
        />
      ) : null}

      <div className="rounded-xl border bg-white p-4 shadow-sm">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search my courses..."
          className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-teal-500"
        />
      </div>

      {coursesQuery.isLoading ? (
        <PageLoading message="Loading your courses..." />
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
          title="No courses yet"
          description="Create your first course using the New Course button."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Lessons</th>
                <th className="px-4 py-3">Enrollments</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id} className="border-b last:border-b-0">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {course.title}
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
                    <div className="flex flex-wrap gap-3 text-sm font-medium">
                      <Link
                        href={`/instructor/courses/${course.id}/lessons`}
                        className="text-teal-700 hover:underline"
                      >
                        Lessons
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEdit(course)}
                        className="text-slate-700 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(course)}
                        disabled={deleteMutation.isPending}
                        className="text-red-600 hover:underline disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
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
