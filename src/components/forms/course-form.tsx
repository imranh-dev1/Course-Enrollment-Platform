"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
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
      className="space-y-4 rounded-xl border bg-white p-5 shadow-sm"
    >
      <h3 className="text-lg font-semibold text-slate-900">
        {initialValues ? "Edit course" : "Create course"}
      </h3>

      {errorMessage ? (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {errorMessage}
        </p>
      ) : null}

      <div>
        <label
          htmlFor="course-title"
          className="mb-1 block text-sm font-medium"
        >
          Title
        </label>
        <input
          id="course-title"
          {...register("title")}
          className="w-full rounded-md border px-3 py-2 text-sm"
        />
        {errors.title ? (
          <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="course-description"
          className="mb-1 block text-sm font-medium"
        >
          Description
        </label>
        <textarea
          id="course-description"
          {...register("description")}
          rows={4}
          className="w-full rounded-md border px-3 py-2 text-sm"
        />
        {errors.description ? (
          <p className="mt-1 text-xs text-red-600">
            {errors.description.message}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="course-price"
            className="mb-1 block text-sm font-medium"
          >
            Price (USD)
          </label>
          <input
            id="course-price"
            type="number"
            step="0.01"
            {...register("price", { valueAsNumber: true })}
            className="w-full rounded-md border px-3 py-2 text-sm"
          />
          {errors.price ? (
            <p className="mt-1 text-xs text-red-600">{errors.price.message}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="course-category"
            className="mb-1 block text-sm font-medium"
          >
            Category
          </label>
          <select
            id="course-category"
            {...register("categoryId")}
            className="w-full rounded-md border px-3 py-2 text-sm"
          >
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.categoryId ? (
            <p className="mt-1 text-xs text-red-600">
              {errors.categoryId.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="course-status"
            className="mb-1 block text-sm font-medium"
          >
            Status
          </label>
          <select
            id="course-status"
            {...register("status")}
            className="w-full rounded-md border px-3 py-2 text-sm"
          >
            <option value="DRAFT">DRAFT</option>
            <option value="PUBLISHED">PUBLISHED</option>
            <option value="ARCHIVED">ARCHIVED</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="course-thumbnail"
            className="mb-1 block text-sm font-medium"
          >
            Thumbnail URL (optional)
          </label>
          <input
            id="course-thumbnail"
            {...register("thumbnailUrl")}
            className="w-full rounded-md border px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save Course"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
