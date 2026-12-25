"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getCategories } from "@/services/course.service";
import type { Course } from "@/types";

const courseFormSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z
    .number({ message: "Price must be a number" })
    .min(0, "Price cannot be negative"),
  categoryId: z.string().min(1, "Category is required"),
  thumbnailUrl: z.string().trim().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
});

export type CourseFormValues = z.infer<typeof courseFormSchema>;

type Props = {
  initialValues?: Course;
  onSubmit: (values: CourseFormValues) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
  errorMessage?: string | null;
};

export function CourseForm({
  initialValues,
  onSubmit,
  onCancel,
  isSubmitting,
  errorMessage,
}: Props) {
  const [categories, setCategories] = useState<{ id: string; name: string }[]>(
    [],
  );

  useEffect(() => {
    void getCategories()
      .then((res) => setCategories(res.data.categories))
      .catch(() => setCategories([]));
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CourseFormValues>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      title: initialValues?.title ?? "",
      description: initialValues?.description ?? "",
      price: initialValues ? Number(initialValues.price) : 0,
      categoryId: initialValues?.category?.id ?? "",
      thumbnailUrl: initialValues?.thumbnailUrl ?? "",
      status: initialValues?.status ?? "DRAFT",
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
          {initialValues ? "Edit course" : "Create course"}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Fill in the details below. Courses can be saved as drafts first.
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

      <div>
        <Label htmlFor="course-title">Course title</Label>
        <Input
          id="course-title"
          placeholder="e.g. Modern Web Development"
          aria-invalid={!!errors.title}
          {...register("title")}
        />
        {errors.title ? (
          <p className="field-error">{errors.title.message}</p>
        ) : null}
      </div>

      <div>
        <Label htmlFor="course-description">Description</Label>
        <Textarea
          id="course-description"
          rows={4}
          placeholder="What will students learn?"
          aria-invalid={!!errors.description}
          {...register("description")}
        />
        {errors.description ? (
          <p className="field-error">{errors.description.message}</p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="course-price">Price (USD)</Label>
          <Input
            id="course-price"
            type="number"
            step="0.01"
            min="0"
            aria-invalid={!!errors.price}
            {...register("price", { valueAsNumber: true })}
          />
          {errors.price ? (
            <p className="field-error">{errors.price.message}</p>
          ) : null}
        </div>

        <div>
          <Label htmlFor="course-category">Category</Label>
          <Select
            id="course-category"
            aria-invalid={!!errors.categoryId}
            {...register("categoryId")}
          >
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </Select>
          {errors.categoryId ? (
            <p className="field-error">{errors.categoryId.message}</p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="course-status">Status</Label>
          <Select id="course-status" {...register("status")}>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </Select>
        </div>

        <div>
          <Label htmlFor="course-thumbnail">Thumbnail URL (optional)</Label>
          <Input
            id="course-thumbnail"
            type="url"
            placeholder="https://..."
            {...register("thumbnailUrl")}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-border pt-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Saving...
            </>
          ) : (
            "Save Course"
          )}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
