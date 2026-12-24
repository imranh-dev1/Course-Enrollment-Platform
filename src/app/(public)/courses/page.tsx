"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageLoading } from "@/components/shared/page-loading";
import { Button } from "@/components/ui/button";
import { getCategories, getCourses } from "@/services/course.service";

export default function CoursesPage() {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const coursesQuery = useQuery({
    queryKey: ["courses", { search, categoryId, sort, page }],
    queryFn: () =>
      getCourses({
        search: search || undefined,
        categoryId: categoryId || undefined,
        sort,
        page: String(page),
        limit: "9",
      }),
  });

  const courses = coursesQuery.data?.data.items ?? [];
  const meta = coursesQuery.data?.data.meta;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Explore Courses</h1>
        <p className="mt-2 text-slate-600">
          Find a course that fits your learning goal.
        </p>
      </div>

      <div className="mb-6 grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-4">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search courses..."
          className="rounded-md border px-3 py-2 text-sm outline-none focus:border-teal-500"
        />

        <select
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setPage(1);
          }}
          className="rounded-md border px-3 py-2 text-sm outline-none focus:border-teal-500"
        >
          <option value="">All categories</option>
          {(categoriesQuery.data?.data.categories ?? []).map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="rounded-md border px-3 py-2 text-sm outline-none focus:border-teal-500"
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="title">Title</option>
        </select>

        <Button
          variant="outline"
          onClick={() => {
            setSearch("");
            setCategoryId("");
            setSort("newest");
            setPage(1);
          }}
        >
          Reset
        </Button>
      </div>

      {coursesQuery.isLoading ? (
        <PageLoading message="Loading courses..." />
      ) : null}
      {coursesQuery.isError ? (
        <ErrorState
          message={
            (coursesQuery.error as Error)?.message || "Failed to load courses."
          }
        />
      ) : null}

      {!coursesQuery.isLoading &&
      !coursesQuery.isError &&
      courses.length === 0 ? (
        <EmptyState
          title="No courses found"
          description="Try changing search or filters."
        />
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <Link
            key={course.id}
            href={`/courses/${course.id}`}
            className="rounded-xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-teal-700">
              {course.category?.name ?? "Course"}
            </p>
            <h2 className="mt-2 line-clamp-2 text-lg font-semibold text-slate-900">
              {course.title}
            </h2>
            <p className="mt-2 line-clamp-3 text-sm text-slate-600">
              {course.description}
            </p>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-900">
                ${Number(course.price).toFixed(2)}
              </span>
              <span className="text-slate-500">
                {course._count?.lessons ?? 0} lessons
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              By {course.instructor?.name ?? "Instructor"}
            </p>
          </Link>
        ))}
      </div>

      {meta && meta.totalPages > 1 ? (
        <div className="mt-8 flex items-center justify-center gap-3">
          <Button
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-slate-600">
            Page {meta.page} of {meta.totalPages}
          </span>
          <Button
            variant="outline"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
