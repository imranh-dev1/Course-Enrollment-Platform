import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { Navbar } from "@/components/shared/navbar";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Payment Submitted" };

export default function PaymentSuccessPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="surface max-w-lg p-8 text-center sm:p-10">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="size-8" aria-hidden="true" />
          </span>
          <h1 className="mt-6 text-2xl font-bold tracking-tight">
            Payment submitted
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Thank you. If your payment was completed, the verified Stripe
            webhook will confirm it and update your enrollment status shortly.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/student/enrollments">
              <Button>Go to My Enrollments</Button>
            </Link>
            <Link href="/courses">
              <Button variant="outline">Browse Courses</Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
