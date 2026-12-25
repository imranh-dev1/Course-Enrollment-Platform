import { ArrowUpRight, BookOpen, UserRound } from "lucide-react";
import Link from "next/link";
import { formatCurrency } from "@/lib/format";
import type { Course } from "@/types";

export function CourseCard({ course }: { course: Course }) {
  const thumbnail =
    course.thumbnailUrl && /^https?:\/\//i.test(course.thumbnailUrl)
      ? course.thumbnailUrl
      : null;

  return (
    <Link
      href={`/courses/${course.id}`}
      className="surface group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:border-primary"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-teal-100 via-cyan-50 to-slate-100">
        {thumbnail ? (
          // Course thumbnails are user-supplied external URLs; a plain img keeps
          // arbitrary hosts working without Next image domain configuration.
          // biome-ignore lint/performance/noImgElement: external user-provided image URLs
          <img
            src={thumbnail}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center">
            <BookOpen className="size-10 text-primary/35" aria-hidden="true" />
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-primary shadow-xs">
          {course.category?.name ?? "Course"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="line-clamp-2 text-base font-semibold text-foreground transition-colors group-hover:text-primary">
          {course.title}
        </h2>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-6 text-muted-foreground">
          {course.description}
        </p>

        <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
          <UserRound className="size-3.5" aria-hidden="true" />
          <span className="truncate">
            {course.instructor?.name ?? "Instructor"}
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
          <span className="text-lg font-bold text-foreground">
            {formatCurrency(course.price)}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
            {course._count?.lessons ?? 0} lessons
            <ArrowUpRight
              className="size-3.5 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
