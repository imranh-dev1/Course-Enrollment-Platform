"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
      className="surface space-y-5 p-6"
      noValidate
    >
      <div>
        <h3 className="text-lg font-semibold tracking-tight">
          {initialValues ? "Edit lesson" : "Add lesson"}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Lessons appear in order of their position number.
        </p>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <div>
          <Label htmlFor="lesson-title">Lesson title</Label>
          <Input
            id="lesson-title"
            placeholder="e.g. Getting started"
            aria-invalid={!!errors.title}
            {...register("title")}
          />
          {errors.title ? (
            <p className="field-error">{errors.title.message}</p>
          ) : null}
        </div>

        <div>
          <Label htmlFor="lesson-position">Position</Label>
          <Input
            id="lesson-position"
            type="number"
            min={1}
            aria-invalid={!!errors.position}
            {...register("position", { valueAsNumber: true })}
          />
          {errors.position ? (
            <p className="field-error">{errors.position.message}</p>
          ) : null}
        </div>
      </div>

      <div>
        <Label htmlFor="lesson-content">Content</Label>
        <Textarea
          id="lesson-content"
          rows={5}
          placeholder="Lesson notes and description..."
          aria-invalid={!!errors.content}
          {...register("content")}
        />
        {errors.content ? (
          <p className="field-error">{errors.content.message}</p>
        ) : null}
      </div>

      <div>
        <Label htmlFor="lesson-video-url">Video URL (optional)</Label>
        <Input
          id="lesson-video-url"
          type="url"
          placeholder="https://..."
          aria-invalid={!!errors.videoUrl}
          {...register("videoUrl")}
        />
        {errors.videoUrl ? (
          <p className="field-error">{errors.videoUrl.message}</p>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border pt-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Saving...
            </>
          ) : (
            "Save Lesson"
          )}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
