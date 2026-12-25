"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Pagination } from "@/components/dashboard/pagination";
import { StatusBadge } from "@/components/dashboard/status-badge";
import {
  CourseForm,
  type CourseFormValues,
} from "@/components/forms/course-form";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { TableSkeleton } from "@/components/shared/skeleton";
import { TableShell } from "@/components/shared/table-shell";
import { useToast } from "@/components/shared/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getErrorMessage } from "@/lib/error-message";
import { formatCurrency } from "@/lib/format";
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
  const { success, error: showError } = useToast();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);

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
    onSuccess: (_res, { id }) => {
      setFormError(null);
      setShowForm(false);
      setEditingCourse(null);
      success(id ? "Course updated." : "Course created.");
      refresh();
    },
    onError: (error) =>
      setFormError(getErrorMessage(error, "Could not save course.")),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteCourse(id),
    onSuccess: () => {
      success("Course deleted.");
      setCourseToDelete(null);
      refresh();
    },
    onError: (error) => {
      const message = getErrorMessage(error, "Could not delete course.");
      showError(message);
      setCourseToDelete(null);
    },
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Courses"
        description="Create, edit, publish, and manage lessons for your courses."
        action={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            New Course
          </Button>
        }
      />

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

      <div className="surface p-4">
        <Label htmlFor="my-course-search">Search my courses</Label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="my-course-search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by title or description..."
            className="pl-9"
          />
        </div>
      </div>

      {coursesQuery.isLoading ? (
        <TableSkeleton rows={5} />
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
          icon={BookOpen}
          title="No courses yet"
          description="Create your first course using the New Course button."
          action={
            <Button size="sm" onClick={openCreate}>
              <Plus className="size-4" aria-hidden="true" />
              New Course
            </Button>
          }
        />
      ) : (
        <TableShell>
          <thead>
            <tr>
              <th className="table-head">Title</th>
              <th className="table-head">Category</th>
              <th className="table-head">Price</th>
              <th className="table-head">Status</th>
              <th className="table-head">Lessons</th>
              <th className="table-head">Enrollments</th>
              <th className="table-head">Actions</th>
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
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href={`/instructor/courses/${course.id}/lessons`}
                      className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                    >
                      <BookOpen className="size-3.5" aria-hidden="true" />
                      Lessons
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEdit(course)}
                      className="inline-flex items-center gap-1 font-medium text-muted-foreground hover:text-foreground hover:underline"
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setCourseToDelete(course)}
                      className="inline-flex items-center gap-1 font-medium text-red-600 hover:underline"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      )}

      <Pagination meta={meta} onPageChange={setPage} />

      <ConfirmDialog
        open={!!courseToDelete}
        title={`Delete "${courseToDelete?.title ?? ""}"?`}
        description="This action cannot be undone. Courses with enrollments cannot be deleted."
        confirmLabel="Delete course"
        isPending={deleteMutation.isPending}
        onCancel={() => setCourseToDelete(null)}
        onConfirm={() => {
          if (courseToDelete) deleteMutation.mutate(courseToDelete.id);
        }}
      />
    </div>
  );
}
