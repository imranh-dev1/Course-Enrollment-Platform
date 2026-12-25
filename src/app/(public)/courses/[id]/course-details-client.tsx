"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Clock3,
  CreditCard,
  Loader2,
  PlayCircle,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/shared/skeleton";
import { useToast } from "@/components/shared/toast";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/error-message";
import { formatCurrency } from "@/lib/format";
import { useAuth } from "@/providers/auth-provider";
import { getCourseById } from "@/services/course.service";

function CourseDetailsSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Skeleton className="h-4 w-36" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-56 w-full rounded-xl" />
        </div>
        <div className="surface h-fit space-y-4 p-6">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    </div>
  );
}

export default function CourseDetailsClient() {
  const params = useParams<{ id: string }>();
  const courseId = params.id;
  const router = useRouter();
  const { user } = useAuth();
  const { error: showErrorToast, success: showSuccessToast } = useToast();
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const courseQuery = useQuery({
    queryKey: ["course", courseId],
    queryFn: () => getCourseById(courseId),
    enabled: !!courseId,
  });

  const enrollMutation = useMutation({
    mutationFn: () =>
      api<{
        success: boolean;
        message: string;
        data: { checkoutUrl: string };
      }>("/enrollments/checkout", {
        method: "POST",
        body: { courseId },
      }),
    onSuccess: (res) => {
      setCheckoutError(null);
      showSuccessToast("Redirecting to secure checkout...");
      window.location.href = res.data.checkoutUrl;
    },
    onError: (err) => {
      const message = getErrorMessage(err, "Could not start checkout.");
      setCheckoutError(message);
      showErrorToast(message);
    },
  });

  const handleEnroll = () => {
    setCheckoutError(null);
    if (!user) {
      router.push(`/login?next=/courses/${courseId}`);
      return;
    }
    if (user.role !== "STUDENT") {
      const message = "Only student accounts can enroll in courses.";
      setCheckoutError(message);
      showErrorToast(message);
      return;
    }
    enrollMutation.mutate();
  };

  if (courseQuery.isLoading) return <CourseDetailsSkeleton />;

  if (courseQuery.isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <ErrorState
          message={getErrorMessage(courseQuery.error, "Failed to load course.")}
          onRetry={() => void courseQuery.refetch()}
        />
      </div>
    );
  }

  const course = courseQuery.data?.data.course;
  if (!course) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <EmptyState
          icon={BookOpen}
          title="Course not found"
          description="This course may be unavailable or no longer published."
          action={
            <Link href="/courses">
              <Button variant="outline" size="sm">
                Back to courses
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const lessons = course.lessons ?? [];
  const thumbnail =
    course.thumbnailUrl && /^https?:\/\//i.test(course.thumbnailUrl)
      ? course.thumbnailUrl
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <Link
        href="/courses"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to courses
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              {course.category?.name ?? "Course"}
            </span>
            <span className="text-xs font-medium text-muted-foreground">
              {course.status}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            {course.title}
          </h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            {course.description}
          </p>

          {thumbnail ? (
            <div className="surface mt-6 overflow-hidden">
              {/* biome-ignore lint/performance/noImgElement: external user-provided thumbnail URL */}
              <img
                src={thumbnail}
                alt={`${course.title} thumbnail`}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-border bg-white px-5 py-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <UserRound className="size-4 text-primary" aria-hidden="true" />
              Instructor:{" "}
              <strong className="font-semibold text-foreground">
                {course.instructor?.name ?? "Instructor"}
              </strong>
            </span>
            <span className="inline-flex items-center gap-2">
              <PlayCircle className="size-4 text-primary" aria-hidden="true" />
              {course._count?.lessons ?? lessons.length} lessons
            </span>
          </div>

          <section className="mt-10">
            <h2 className="text-xl font-bold tracking-tight">Course lessons</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Topics covered in this course, in order.
            </p>
            <div className="mt-5 space-y-3">
              {lessons.length === 0 ? (
                <EmptyState
                  icon={Clock3}
                  title="No lessons yet"
                  description="The instructor will add lessons soon."
                />
              ) : (
                lessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="surface flex items-start gap-4 p-4 transition-colors hover:border-primary/30"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                      {lesson.position}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold">{lesson.title}</p>
                      {"content" in lesson && lesson.content ? (
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                          {lesson.content}
                        </p>
                      ) : null}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        <aside className="surface h-fit p-6 lg:sticky lg:top-24">
          <p className="text-sm font-medium text-muted-foreground">
            Course price
          </p>
          <p className="mt-1 text-4xl font-bold tracking-tight">
            {formatCurrency(course.price)}
          </p>
          <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <BookOpen className="size-4 text-primary" aria-hidden="true" />
            {course._count?.lessons ?? lessons.length} lessons included
          </div>

          <div className="mt-6 border-t border-border pt-5">
            {checkoutError ? (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
              >
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{checkoutError}</span>
              </div>
            ) : null}

            <Button
              size="lg"
              className="w-full"
              onClick={handleEnroll}
              disabled={enrollMutation.isPending}
            >
              {enrollMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Starting checkout...
                </>
              ) : (
                <>
                  <CreditCard className="size-4" aria-hidden="true" />
                  Enroll & Pay
                </>
              )}
            </Button>
            <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
              <ShieldCheck
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              You will be redirected to Stripe checkout. Enrollment is confirmed
              only after server webhook verification.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
