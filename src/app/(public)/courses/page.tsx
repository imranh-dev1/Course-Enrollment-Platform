"use client";

import { useQuery } from "@tanstack/react-query";
import { BookOpen, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Pagination } from "@/components/dashboard/pagination";
import { CourseCard } from "@/components/shared/course-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { CourseGridSkeleton } from "@/components/shared/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { getErrorMessage } from "@/lib/error-message";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { getCategories, getCourses } from "@/services/course.service";

export default function CoursesPage() {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const coursesQuery = useQuery({
    queryKey: ["courses", { debouncedSearch, categoryId, sort, page }],
    queryFn: () =>
      getCourses({
        search: debouncedSearch.trim() || undefined,
        categoryId: categoryId || undefined,
        sort,
        page: String(page),
        limit: "9",
      }),
  });

  const courses = coursesQuery.data?.data.items ?? [];
  const meta = coursesQuery.data?.data.meta;
  const hasFilters = Boolean(search || categoryId || sort !== "newest");

  const resetFilters = () => {
    setSearch("");
    setCategoryId("");
    setSort("newest");
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
      <div>
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">
          Course catalog
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Explore Courses
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          Find a course that fits your learning goal.
        </p>
      </div>

      <div className="surface mt-8 p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          <SlidersHorizontal className="size-3.5" aria-hidden="true" />
          Filter courses
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_auto]">
          <div>
            <Label htmlFor="course-search">Search</Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="course-search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by title or keyword..."
                className="pl-9"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="course-category-filter">Category</Label>
            <Select
              id="course-category-filter"
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All categories</option>
              {(categoriesQuery.data?.data.categories ?? []).map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="course-sort">Sort by</Label>
            <Select
              id="course-sort"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="title">Title</option>
            </Select>
          </div>

          <div className="flex items-end">
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
              disabled={!hasFilters}
              className="w-full lg:w-auto"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Reset
            </Button>
          </div>
        </div>
      </div>

      {!coursesQuery.isLoading && !coursesQuery.isError ? (
        <p className="mt-6 text-sm text-muted-foreground">
          {meta?.total ?? 0} course{(meta?.total ?? 0) === 1 ? "" : "s"} found
        </p>
      ) : null}

      {coursesQuery.isLoading ? (
        <div className="mt-6">
          <CourseGridSkeleton />
        </div>
      ) : coursesQuery.isError ? (
        <div className="mt-6">
          <ErrorState
            message={getErrorMessage(
              coursesQuery.error,
              "Failed to load courses.",
            )}
            onRetry={() => void coursesQuery.refetch()}
          />
        </div>
      ) : courses.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={BookOpen}
            title="No courses found"
            description="Try changing your search or filters to see more results."
            action={
              hasFilters ? (
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}

      <div className="mt-8">
        <Pagination meta={meta} onPageChange={setPage} />
      </div>
    </div>
  );
}
