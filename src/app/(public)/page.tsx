import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const highlights = [
  {
    icon: BookOpen,
    title: "Structured learning",
    description:
      "Courses organized into clear, sequential lessons you can follow at your own pace.",
  },
  {
    icon: Users,
    title: "Role-based workspaces",
    description:
      "Dedicated dashboards for students, instructors, and administrators.",
  },
  {
    icon: ShieldCheck,
    title: "Secure enrollment",
    description:
      "Server-verified Stripe checkout keeps prices and payments trustworthy.",
  },
];

const steps = [
  {
    icon: GraduationCap,
    step: "01",
    title: "Explore courses",
    description:
      "Search, filter, and compare published courses by category and price.",
  },
  {
    icon: CreditCard,
    step: "02",
    title: "Enroll securely",
    description:
      "Check out through Stripe and get instant confirmation once payment is verified.",
  },
  {
    icon: LayoutDashboard,
    step: "03",
    title: "Track progress",
    description:
      "Review enrollments, payment history, and teaching activity from your dashboard.",
  },
];

export default function HomePage() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-teal-50/90 via-white to-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-teal-200/35 blur-3xl"
        />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:items-center md:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3 py-1 text-xs font-semibold text-teal-800 shadow-xs">
              <span className="size-1.5 rounded-full bg-teal-600" />
              Learn. Build. Grow.
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
              Practical courses for{" "}
              <span className="text-primary">real-world skills</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              SkillUp helps students discover quality courses, enroll securely,
              and track learning progress. Instructors publish courses and
              manage lessons from a single workspace.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/courses">
                <Button size="lg" className="gap-2">
                  Browse Courses{" "}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" variant="outline">
                  Create Account
                </Button>
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground">
              {[
                "Student & instructor dashboards",
                "Verified payments",
                "Role-based access",
              ].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="size-4 text-primary"
                    aria-hidden="true"
                  />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="surface p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-semibold">Why SkillUp?</h2>
                <p className="text-xs text-muted-foreground">
                  Built for a complete learning workflow
                </p>
              </div>
            </div>
            <div className="mt-6 space-y-5">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex gap-3.5">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-4.5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{item.title}</p>
                      <p className="mt-0.5 text-sm leading-6 text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            How it works
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            From discovery to enrollment in three steps
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            A straightforward experience for learners and course creators alike.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="surface p-6">
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="text-2xl font-bold text-primary/25">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-t border-border bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Ready to start learning?
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Explore the catalog and enroll in your first course today.
            </p>
          </div>
          <Link href="/courses">
            <Button size="lg" className="gap-2">
              Explore Courses{" "}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
