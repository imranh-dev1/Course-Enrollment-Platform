"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { PageLoading } from "@/components/shared/page-loading";
import { useAuth } from "@/providers/auth-provider";

const navByRole = {
  STUDENT: [
    { href: "/student", label: "Overview" },
    { href: "/student/enrollments", label: "My Enrollments" },
    { href: "/student/payments", label: "Payments" },
  ],
  INSTRUCTOR: [
    { href: "/instructor", label: "Overview" },
    { href: "/instructor/courses", label: "My Courses" },
  ],
  ADMIN: [
    { href: "/admin", label: "Overview" },
    { href: "/admin/users", label: "Users" },
    { href: "/admin/courses", label: "Courses" },
    { href: "/admin/enrollments", label: "Enrollments" },
    { href: "/admin/payments", label: "Payments" },
  ],
} as const;

function getRoleFromPath(pathname: string) {
  if (pathname.startsWith("/admin")) return "ADMIN";
  if (pathname.startsWith("/instructor")) return "INSTRUCTOR";
  return "STUDENT";
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const expectedRole = getRoleFromPath(pathname);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user.role !== expectedRole) {
      // Send user to their own dashboard if they open the wrong role area.
      const target =
        user.role === "ADMIN"
          ? "/admin"
          : user.role === "INSTRUCTOR"
            ? "/instructor"
            : "/student";
      router.replace(target);
    }
  }, [isLoading, user, router, pathname, expectedRole]);

  if (isLoading || !user || user.role !== expectedRole) {
    return <PageLoading message="Checking your account..." />;
  }

  const navItems = navByRole[user.role];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div>
            <Link href="/" className="text-xl font-bold text-slate-900">
              Skill<span className="text-teal-600">Up</span>
            </Link>
            <p className="text-xs text-slate-500">{user.role} dashboard</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-600 sm:block">
              {user.name}
            </span>
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.push("/login");
              }}
              className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-slate-50"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
        <aside className="rounded-xl border bg-white p-3">
          <nav className="flex flex-row gap-2 overflow-x-auto md:flex-col">
            {navItems.map((item) => {
              const active =
                item.href === "/admin" ||
                item.href === "/instructor" ||
                item.href === "/student"
                  ? pathname === item.href
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap ${
                    active
                      ? "bg-teal-50 text-teal-700"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
