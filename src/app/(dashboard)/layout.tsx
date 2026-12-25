"use client";

import {
  BookOpen,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLink } from "@/components/shared/navbar";
import { PageLoading } from "@/components/shared/page-loading";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

type NavItem = { href: string; label: string; icon: typeof LayoutDashboard };

const navByRole: Record<"STUDENT" | "INSTRUCTOR" | "ADMIN", NavItem[]> = {
  STUDENT: [
    { href: "/student", label: "Overview", icon: LayoutDashboard },
    { href: "/student/enrollments", label: "My Enrollments", icon: BookOpen },
    { href: "/student/payments", label: "Payments", icon: CreditCard },
  ],
  INSTRUCTOR: [
    { href: "/instructor", label: "Overview", icon: LayoutDashboard },
    { href: "/instructor/courses", label: "My Courses", icon: GraduationCap },
  ],
  ADMIN: [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/courses", label: "Courses", icon: GraduationCap },
    { href: "/admin/enrollments", label: "Enrollments", icon: BookOpen },
    { href: "/admin/payments", label: "Payments", icon: CreditCard },
  ],
};

const roleHome: Record<string, string> = {
  ADMIN: "/admin",
  INSTRUCTOR: "/instructor",
  STUDENT: "/student",
};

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
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user.role !== expectedRole) {
      router.replace(roleHome[user.role] ?? "/student");
    }
  }, [isLoading, user, router, pathname, expectedRole]);

  if (isLoading || !user || user.role !== expectedRole) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <PageLoading message="Checking your account..." variant="dashboard" />
      </div>
    );
  }

  const navItems = navByRole[user.role];

  const navLinks = (
    <nav aria-label="Dashboard navigation" className="flex flex-col gap-1">
      {navItems.map((item) => {
        const active =
          item.href === roleHome[user.role]
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMenuOpen(false)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4.5 shrink-0" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const userCard = (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/40 p-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
        {getInitials(user.name)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">
          {user.name}
        </p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
      <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold tracking-wide text-primary ring-1 ring-border">
        <Shield className="size-3" aria-hidden="true" />
        {user.role}
      </span>
    </div>
  );

  const handleLogout = async () => {
    await logout();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen flex-col bg-background lg:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-border px-5">
          <BrandLink />
        </div>
        <div className="flex-1 space-y-6 p-4">
          <p className="px-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {user.role.charAt(0) + user.role.slice(1).toLowerCase()} workspace
          </p>
          {navLinks}
        </div>
        <div className="space-y-3 border-t border-border p-4">
          {userCard}
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-center"
            onClick={handleLogout}
          >
            <LogOut className="size-4" aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </aside>

      {/* Mobile drawer */}
      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-slate-900/40"
          />
          <div className="relative flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-border px-5">
              <BrandLink />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation"
                className="rounded-md p-2 text-muted-foreground hover:bg-muted"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1 space-y-6 p-4">
              <p className="px-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {user.role.charAt(0) + user.role.slice(1).toLowerCase()}{" "}
                workspace
              </p>
              {navLinks}
            </div>
            <div className="space-y-3 border-t border-border p-4">
              {userCard}
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={handleLogout}
              >
                <LogOut className="size-4" aria-hidden="true" />
                Sign out
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation"
              className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-foreground lg:hidden"
            >
              <Menu className="size-5" />
            </button>
            <div className="lg:hidden">
              <BrandLink />
            </div>
            <span className="hidden text-sm font-medium text-muted-foreground lg:block">
              {user.role.charAt(0) + user.role.slice(1).toLowerCase()} Dashboard
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden text-sm font-medium text-muted-foreground hover:text-primary sm:block"
            >
              View site
            </Link>
            <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary lg:hidden">
              {getInitials(user.name)}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
