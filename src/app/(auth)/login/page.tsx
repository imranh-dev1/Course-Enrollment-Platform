import { BookOpen, ShieldCheck, Users } from "lucide-react";
import { Suspense } from "react";
import { LoginForm } from "@/components/forms/login-form";
import { Footer } from "@/components/shared/footer";
import { Navbar } from "@/components/shared/navbar";
import { Skeleton } from "@/components/shared/skeleton";

function FormSkeleton() {
  return (
    <div className="surface w-full p-8">
      <Skeleton className="h-7 w-40" />
      <Skeleton className="mt-3 h-4 w-56" />
      <Skeleton className="mt-6 h-10 w-full" />
      <Skeleton className="mt-4 h-10 w-full" />
      <Skeleton className="mt-6 h-10 w-full" />
    </div>
  );
}

export const metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="grid w-full max-w-5xl items-center gap-10 lg:grid-cols-2">
          <div className="mx-auto w-full max-w-md lg:mx-0">
            <Suspense fallback={<FormSkeleton />}>
              <LoginForm />
            </Suspense>
          </div>

          <div className="hidden rounded-2xl border border-teal-200/60 bg-gradient-to-br from-teal-600 via-teal-700 to-slate-900 p-10 text-white shadow-lg lg:block">
            <p className="text-xs font-semibold tracking-widest text-teal-200 uppercase">
              SkillUp learning platform
            </p>
            <h2 className="mt-4 text-3xl font-bold leading-tight">
              Everything you need to learn, teach, and grow.
            </h2>
            <p className="mt-4 text-sm leading-6 text-teal-50/85">
              Browse curated courses, track your enrollments, and manage lessons
              from one clean workspace.
            </p>
            <div className="mt-8 space-y-4">
              {[
                { icon: BookOpen, text: "Structured lessons for every course" },
                {
                  icon: ShieldCheck,
                  text: "Secure Stripe-verified enrollment",
                },
                {
                  icon: Users,
                  text: "Dedicated student, instructor & admin tools",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.text}
                    className="flex items-center gap-3 text-sm"
                  >
                    <span className="flex size-9 items-center justify-center rounded-lg bg-white/15">
                      <Icon className="size-4.5" aria-hidden="true" />
                    </span>
                    {item.text}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
