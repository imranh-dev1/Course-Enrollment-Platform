"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  LessonForm,
  type LessonFormValues,
} from "@/components/forms/lesson-form";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageLoading } from "@/components/shared/page-loading";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/error-message";
import {
  createLesson,
  deleteLesson,
  getCourseLessons,
  getMyCourses,
  type LessonInput,
  updateLesson,
} from "@/services/course.service";
import type { Lesson } from "@/types";

export default function InstructorLessonsPage() {
  const params = useParams<{ id: string }>();
  const courseId = params.id;
  const queryClient = useQueryClient();

  const [showForm, setShowForm] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const lessonsQuery = useQuery({
    queryKey: ["lessons", courseId],
    queryFn: () => getCourseLessons(courseId),
    enabled: !!courseId,
  });

  const coursesQuery = useQuery({
    queryKey: ["courses", "mine", "all"],
    queryFn: () => getMyCourses({ limit: "50" }),
    enabled: !!courseId,
  });

  const lessons = lessonsQuery.data?.data.lessons ?? [];
  const course = (coursesQuery.data?.data.items ?? []).find(
    (item) => item.id === courseId,
  );
  const nextPosition =
    lessons.length > 0 ? Math.max(...lessons.map((l) => l.position)) + 1 : 1;

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["lessons", courseId] });
    void queryClient.invalidateQueries({ queryKey: ["courses"] });
    void queryClient.invalidateQueries({
      queryKey: ["dashboard", "instructor"],
    });
  };

  const saveMutation = useMutation({
    mutationFn: ({ id, values }: { id?: string; values: LessonFormValues }) => {
      const input: LessonInput = {
        title: values.title,
        content: values.content,
        videoUrl: values.videoUrl || undefined,
        position: values.position,
      };
      return id ? updateLesson(id, input) : createLesson(courseId, input);
    },
    onSuccess: () => {
      setFormError(null);
      setShowForm(false);
      setEditingLesson(null);
      refresh();
    },
    onError: (error) =>
      setFormError(getErrorMessage(error, "Could not save lesson.")),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteLesson(id),
    onSuccess: () => {
      setActionError(null);
      refresh();
    },
    onError: (error) =>
      setActionError(getErrorMessage(error, "Could not delete lesson.")),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/instructor/courses"
            className="text-sm font-medium text-teal-700 hover:underline"
          >
            ← Back to My Courses
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Lessons: {course?.title ?? "Course"}
          </h1>
          <p className="mt-1 text-slate-600">
            Add, reorder, edit, and remove lessons in this course.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingLesson(null);
            setFormError(null);
            setShowForm(true);
          }}
        >
          Add Lesson
        </Button>
      </div>

      {actionError ? <ErrorState message={actionError} /> : null}

      {showForm ? (
        <LessonForm
          initialValues={editingLesson ?? undefined}
          nextPosition={nextPosition}
          isSubmitting={saveMutation.isPending}
          errorMessage={formError}
          onSubmit={async (values) => {
            await saveMutation.mutateAsync({ id: editingLesson?.id, values });
          }}
          onCancel={() => {
            setShowForm(false);
            setEditingLesson(null);
            setFormError(null);
          }}
        />
      ) : null}

      {lessonsQuery.isLoading ? (
        <PageLoading message="Loading lessons..." />
      ) : null}
      {lessonsQuery.isError ? (
        <ErrorState
          message={getErrorMessage(
            lessonsQuery.error,
            "Failed to load lessons.",
          )}
        />
      ) : lessons.length === 0 ? (
        <EmptyState
          title="No lessons yet"
          description="Use Add Lesson to create the first lesson for this course."
        />
      ) : (
        <div className="space-y-3">
          {lessons.map((lesson) => (
            <div
              key={lesson.id}
              className="rounded-xl border bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium uppercase text-teal-700">
                    Lesson {lesson.position}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-900">
                    {lesson.title}
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-sm text-slate-600">
                    {lesson.content}
                  </p>
                  {lesson.videoUrl ? (
                    <a
                      href={lesson.videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-block text-sm font-medium text-teal-700 hover:underline"
                    >
                      Open video link
                    </a>
                  ) : null}
                </div>
                <div className="flex gap-3 text-sm font-medium">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingLesson(lesson);
                      setFormError(null);
                      setShowForm(true);
                    }}
                    className="text-slate-700 hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={deleteMutation.isPending}
                    onClick={() => {
                      if (!window.confirm(`Delete lesson "${lesson.title}"?`))
                        return;
                      deleteMutation.mutate(lesson.id);
                    }}
                    className="text-red-600 hover:underline disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
