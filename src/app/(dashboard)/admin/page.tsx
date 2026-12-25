"use client";

import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  CreditCard,
  DollarSign,
  GraduationCap,
  Users,
} from "lucide-react";
import Link from "next/link";
import { StatCard } from "@/components/dashboard/stat-card";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatsSkeleton } from "@/components/shared/skeleton";
import { getErrorMessage } from "@/lib/error-message";
import { formatCurrency } from "@/lib/format";
import { getAdminStats } from "@/services/dashboard.service";

const quickLinks = [
  {
    href: "/admin/users",
    title: "Manage Users",
    description: (
      stats: Awaited<ReturnType<typeof getAdminStats>>["data"]["stats"],
    ) =>
      `${stats.users.blocked} blocked accounts — change roles or block access`,
    icon: Users,
  },
  {
    href: "/admin/courses",
    title: "All Courses",
    description: () => "Review published and draft courses",
    icon: GraduationCap,
  },
  {
    href: "/admin/enrollments",
    title: "All Enrollments",
    description: () => "Track and update enrollment statuses",
    icon: BookOpen,
  },
  {
    href: "/admin/payments",
    title: "All Payments",
    description: (
      stats: Awaited<ReturnType<typeof getAdminStats>>["data"]["stats"],
    ) => `${stats.payments.total} total payment records`,
    icon: CreditCard,
  },
];

export default function AdminDashboardPage() {
  const statsQuery = useQuery({
    queryKey: ["dashboard", "admin"],
    queryFn: getAdminStats,
  });

  const stats = statsQuery.data?.data.stats;

  return (
    <div className="space-y-7">
      <PageHeader
        title="Admin Dashboard"
        description="Platform-wide users, courses, enrollments, and payments."
      />

      {statsQuery.isLoading ? (
        <StatsSkeleton />
      ) : statsQuery.isError ? (
        <ErrorState
          message={getErrorMessage(statsQuery.error, "Failed to load stats.")}
          onRetry={() => void statsQuery.refetch()}
        />
      ) : stats ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Users"
              value={stats.users.total}
              hint={`${stats.users.students} students · ${stats.users.instructors} instructors · ${stats.users.admins} admins`}
              icon={Users}
            />
            <StatCard
              label="Courses"
              value={stats.courses.total}
              hint={`${stats.courses.published} published`}
              icon={GraduationCap}
            />
            <StatCard
              label="Enrollments"
              value={stats.enrollments.total}
              hint={`${stats.enrollments.pending} pending · ${stats.enrollments.paid} paid`}
              icon={BookOpen}
            />
            <StatCard
              label="Revenue"
              value={formatCurrency(stats.payments.revenue)}
              hint={`${stats.payments.successful} successful payments`}
              icon={DollarSign}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="surface group flex items-start gap-4 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold group-hover:text-primary">
                      {item.title}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.description(stats)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      ) : null}
    </div>
  );
}
