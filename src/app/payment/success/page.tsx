import Link from "next/link";

export default function PaymentSuccessPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="text-3xl font-bold text-slate-900">Payment submitted</h1>
      <p className="mt-3 text-slate-600">
        Thank you. If your payment was completed, the server webhook will
        confirm it and update your enrollment status shortly.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/student/enrollments"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Go to My Enrollments
        </Link>
        <Link
          href="/courses"
          className="rounded-md border px-4 py-2 text-sm font-medium"
        >
          Browse Courses
        </Link>
      </div>
    </div>
  );
}
