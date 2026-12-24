"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import type { Lesson } from "@/types";

const lessonFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(150),
  content: z
    .string()
    .trim()
    .min(5, "Content must be at least 5 characters")
    .max(10000),
  videoUrl: z
    .string()
    .trim()
    .url("Video URL must be a valid URL")
    .optional()
    .or(z.literal("")),
  position: z
    .number({ message: "Position must be a number" })
    .int()
    .min(1, "Position must be at least 1"),
});

export type LessonFormValues = z.infer<typeof lessonFormSchema>;

type Props = {
  initialValues?: Lesson;
  nextPosition: number;
  onSubmit: (values: LessonFormValues) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
  errorMessage?: string | null;
};

export function LessonForm({
  initialValues,
  nextPosition,
  onSubmit,
  onCancel,
  isSubmitting,
  errorMessage,
}: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LessonFormValues>({
    resolver: zodResolver(lessonFormSchema),
    defaultValues: {
      title: initialValues?.title ?? "",
      content: initialValues?.content ?? "",
      videoUrl: initialValues?.videoUrl ?? "",
      position: initialValues?.position ?? nextPosition,
    },
  });

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-xl border bg-white p-5 shadow-sm"
    >
      <h3 className="text-lg font-semibold text-slate-900">
        {initialValues ? "Edit lesson" : "Add lesson"}
      </h3>

      {errorMessage ? (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {errorMessage}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <div>
          <label
            htmlFor="lesson-title"
            className="mb-1 block text-sm font-medium"
          >
            Title
          </label>
          <input
            id="lesson-title"
            {...register("title")}
            className="w-full rounded-md border px-3 py-2 text-sm"
          />
          {errors.title ? (
            <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="lesson-position"
            className="mb-1 block text-sm font-medium"
          >
            Position
          </label>
          <input
            id="lesson-position"
            type="number"
            min={1}
            {...register("position", { valueAsNumber: true })}
            className="w-full rounded-md border px-3 py-2 text-sm"
          />
          {errors.position ? (
            <p className="mt-1 text-xs text-red-600">
              {errors.position.message}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label
          htmlFor="lesson-content"
          className="mb-1 block text-sm font-medium"
        >
          Content
        </label>
        <textarea
          id="lesson-content"
          {...register("content")}
          rows={5}
          className="w-full rounded-md border px-3 py-2 text-sm"
        />
        {errors.content ? (
          <p className="mt-1 text-xs text-red-600">{errors.content.message}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="lesson-video-url"
          className="mb-1 block text-sm font-medium"
        >
          Video URL (optional)
        </label>
        <input
          id="lesson-video-url"
          {...register("videoUrl")}
          placeholder="https://..."
          className="w-full rounded-md border px-3 py-2 text-sm"
        />
        {errors.videoUrl ? (
          <p className="mt-1 text-xs text-red-600">{errors.videoUrl.message}</p>
        ) : null}
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save Lesson"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
