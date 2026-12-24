import Link from "next/link";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="text-3xl font-bold text-slate-900">Payment cancelled</h1>
      <p className="mt-3 text-slate-600">
        No worries — your payment was cancelled. You can try again anytime.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/courses"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Back to Courses
        </Link>
        <Link
          href="/"
          className="rounded-md border px-4 py-2 text-sm font-medium"
        >
          Home
        </Link>
      </div>
    </div>
  );
}
