import { XCircle } from "lucide-react";
import Link from "next/link";
import { Navbar } from "@/components/shared/navbar";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Payment Cancelled" };

export default function PaymentCancelPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="surface max-w-lg p-8 text-center sm:p-10">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <XCircle className="size-8" aria-hidden="true" />
          </span>
          <h1 className="mt-6 text-2xl font-bold tracking-tight">
            Payment cancelled
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            No worries — your payment was cancelled and no charge was made. You
            can try again anytime from the course page.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/courses">
              <Button>Back to Courses</Button>
            </Link>
            <Link href="/">
              <Button variant="outline">Home</Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
