import { CourseGridSkeleton } from "@/components/shared/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <CourseGridSkeleton count={3} />
    </div>
  );
}
