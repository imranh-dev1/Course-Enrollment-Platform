"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Pencil, PlayCircle, Plus, Trash2 } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  LessonForm,
  type LessonFormValues,
} from "@/components/forms/lesson-form";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { TableSkeleton } from "@/components/shared/skeleton";
import { useToast } from "@/components/shared/toast";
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
  const { success, error: showError } = useToast();

  const [showForm, setShowForm] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [lessonToDelete, setLessonToDelete] = useState<Lesson | null>(null);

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
    onSuccess: (_res, { id }) => {
      setFormError(null);
      setShowForm(false);
      setEditingLesson(null);
      success(id ? "Lesson updated." : "Lesson added.");
      refresh();
    },
    onError: (error) =>
      setFormError(getErrorMessage(error, "Could not save lesson.")),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteLesson(id),
    onSuccess: () => {
      success("Lesson deleted.");
      setLessonToDelete(null);
      refresh();
    },
    onError: (error) => {
      showError(getErrorMessage(error, "Could not delete lesson."));
      setLessonToDelete(null);
    },
  });

  const openCreate = () => {
    setEditingLesson(null);
    setFormError(null);
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Lessons: ${course?.title ?? "Course"}`}
        description="Add, reorder, edit, and remove lessons in this course."
        backHref="/instructor/courses"
        backLabel="Back to My Courses"
        action={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            Add Lesson
          </Button>
        }
      />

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
        <TableSkeleton rows={4} />
      ) : lessonsQuery.isError ? (
        <ErrorState
          message={getErrorMessage(
            lessonsQuery.error,
            "Failed to load lessons.",
          )}
          onRetry={() => void lessonsQuery.refetch()}
        />
      ) : lessons.length === 0 ? (
        <EmptyState
          icon={PlayCircle}
          title="No lessons yet"
          description="Use Add Lesson to create the first lesson for this course."
          action={
            <Button size="sm" onClick={openCreate}>
              <Plus className="size-4" aria-hidden="true" />
              Add Lesson
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {lessons.map((lesson) => (
            <div
              key={lesson.id}
              className="surface flex flex-wrap items-start justify-between gap-4 p-5"
            >
              <div className="flex min-w-0 flex-1 items-start gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                  {lesson.position}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-wide text-primary uppercase">
                    Lesson {lesson.position}
                  </p>
                  <h2 className="mt-0.5 text-base font-semibold">
                    {lesson.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-6 text-muted-foreground">
                    {lesson.content}
                  </p>
                  {lesson.videoUrl ? (
                    <a
                      href={lesson.videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                    >
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                      Open video link
                    </a>
                  ) : null}
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm font-medium">
                <button
                  type="button"
                  onClick={() => {
                    setEditingLesson(lesson);
                    setFormError(null);
                    setShowForm(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground hover:underline"
                >
                  <Pencil className="size-3.5" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setLessonToDelete(lesson)}
                  className="inline-flex items-center gap-1.5 text-red-600 hover:underline"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!lessonToDelete}
        title={`Delete "${lessonToDelete?.title ?? ""}"?`}
        description="This action cannot be undone."
        confirmLabel="Delete lesson"
        isPending={deleteMutation.isPending}
        onCancel={() => setLessonToDelete(null)}
        onConfirm={() => {
          if (lessonToDelete) deleteMutation.mutate(lessonToDelete.id);
        }}
      />
    </div>
  );
}
