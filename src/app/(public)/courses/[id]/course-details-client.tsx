"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageLoading } from "@/components/shared/page-loading";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/error-message";
import { useAuth } from "@/providers/auth-provider";
import { getCourseById } from "@/services/course.service";

export default function CourseDetailsClient() {
  const params = useParams<{ id: string }>();
  const courseId = params.id;
  const router = useRouter();
  const { user } = useAuth();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const courseQuery = useQuery({
    queryKey: ["course", courseId],
    queryFn: () => getCourseById(courseId),
    enabled: !!courseId,
  });

  const enrollMutation = useMutation({
    mutationFn: async () => {
      return api<{
        success: boolean;
        message: string;
        data: { checkoutUrl: string };
      }>("/enrollments/checkout", {
        method: "POST",
        body: { courseId },
      });
    },
    onSuccess: (res) => {
      setError(null);
      setMessage("Redirecting to secure checkout...");
      window.location.href = res.data.checkoutUrl;
    },
    onError: (err) => {
      setMessage(null);
      setError(getErrorMessage(err, "Could not start checkout."));
    },
  });

  if (courseQuery.isLoading) return <PageLoading message="Loading course..." />;
  if (courseQuery.isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <ErrorState
          message={
            (courseQuery.error as Error)?.message || "Failed to load course."
          }
        />
      </div>
    );
  }

  const course = courseQuery.data?.data.course;
  if (!course) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <EmptyState
          title="Course not found"
          description="This course may be unavailable."
        />
      </div>
    );
  }

  const handleEnroll = () => {
    setMessage(null);
    setError(null);

    if (!user) {
      router.push(`/login?next=/courses/${courseId}`);
      return;
    }
    if (user.role !== "STUDENT") {
      setError("Only student accounts can enroll in courses.");
      return;
    }
    enrollMutation.mutate();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/courses" className="text-sm text-teal-700 hover:underline">
        ← Back to courses
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div>
          <p className="text-sm font-medium text-teal-700">
            {course.category?.name ?? "Course"}
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            {course.title}
          </h1>
          <p className="mt-3 text-slate-600">{course.description}</p>
          <p className="mt-4 text-sm text-slate-500">
            Instructor:{" "}
            <span className="font-medium text-slate-700">
              {course.instructor?.name ?? "Instructor"}
            </span>
          </p>

          <div className="mt-8">
            <h2 className="text-xl font-semibold text-slate-900">Lessons</h2>
            <div className="mt-4 space-y-3">
              {(course.lessons ?? []).length === 0 ? (
                <EmptyState
                  title="No lessons yet"
                  description="The instructor will add lessons soon."
                />
              ) : (
                (course.lessons ?? []).map((lesson) => (
                  <div
                    key={lesson.id}
                    className="rounded-lg border bg-white px-4 py-3"
                  >
                    <p className="text-sm text-slate-500">
                      Lesson {lesson.position}
                    </p>
                    <p className="font-medium text-slate-900">{lesson.title}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Course price</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            ${Number(course.price).toFixed(2)}
          </p>
          <p className="mt-2 text-sm text-slate-600">
            {course._count?.lessons ?? 0} lessons
          </p>

          {message ? (
            <p className="mt-4 rounded-md bg-green-50 p-3 text-sm text-green-700">
              {message}
            </p>
          ) : null}
          {error ? (
            <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <Button
            className="mt-5 w-full"
            onClick={handleEnroll}
            disabled={enrollMutation.isPending}
          >
            {enrollMutation.isPending ? "Starting checkout..." : "Enroll & Pay"}
          </Button>
          <p className="mt-3 text-xs text-slate-500">
            You will be redirected to Stripe test checkout. Enrollment is
            confirmed after server webhook verification.
          </p>
        </aside>
      </div>
    </div>
  );
}
