import { ArrowRight, BookOpen, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div>
      <section className="border-b bg-gradient-to-b from-teal-50 to-slate-50">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:items-center md:py-24">
          <div>
            <p className="mb-3 inline-block rounded-full bg-teal-100 px-3 py-1 text-sm font-medium text-teal-800">
              Learn. Build. Grow.
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Practical courses for real-world skills
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-600">
              SkillUp helps students discover quality courses, enroll securely,
              and track learning progress. Instructors can publish courses and
              manage lessons with ease.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/courses">
                <Button className="gap-2">
                  Browse Courses <ArrowRight size={16} />
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="outline">Create Account</Button>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">
              Why SkillUp?
            </h2>
            <div className="mt-5 space-y-4">
              <div className="flex gap-3">
                <div className="rounded-lg bg-teal-50 p-2 text-teal-700">
                  <BookOpen size={20} />
                </div>
                <div>
                  <p className="font-medium">Structured learning</p>
                  <p className="text-sm text-slate-600">
                    Courses are organized into clear lessons.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="rounded-lg bg-teal-50 p-2 text-teal-700">
                  <Users size={20} />
                </div>
                <div>
                  <p className="font-medium">Role-based dashboards</p>
                  <p className="text-sm text-slate-600">
                    Students, instructors, and admins get the right tools.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="rounded-lg bg-teal-50 p-2 text-teal-700">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <p className="font-medium">Secure enrollment</p>
                  <p className="text-sm text-slate-600">
                    Payments are verified on the server with Stripe.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Start learning today
            </h2>
            <p className="mt-2 text-slate-600">
              Explore published courses and enroll in a few clicks.
            </p>
          </div>
          <Link
            href="/courses"
            className="text-sm font-medium text-teal-700 hover:underline"
          >
            View all courses
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Browse courses",
              text: "Search and filter courses by category and price.",
            },
            {
              title: "Enroll securely",
              text: "Checkout with Stripe test mode and track payment status.",
            },
            {
              title: "Manage teaching",
              text: "Instructors create courses and lessons from their dashboard.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border bg-white p-5 shadow-sm"
            >
              <h3 className="font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{item.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
