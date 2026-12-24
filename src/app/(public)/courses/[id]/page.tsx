import { Suspense } from "react";
import { PageLoading } from "@/components/shared/page-loading";
import CourseDetailsClient from "./course-details-client";

export default function CourseDetailsPage() {
  return (
    <Suspense fallback={<PageLoading message="Loading course..." />}>
      <CourseDetailsClient />
    </Suspense>
  );
}
