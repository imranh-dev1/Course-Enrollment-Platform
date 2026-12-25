"use client";

import { GraduationCap, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

function dashboardPath(role: string) {
  if (role === "ADMIN") return "/admin";
  if (role === "INSTRUCTOR") return "/instructor";
  return "/student";
}

export function BrandLink({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 font-bold tracking-tight",
        className,
      )}
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
        <GraduationCap className="size-5" aria-hidden="true" />
      </span>
      <span className="text-lg text-foreground">
        Skill<span className="text-primary">Up</span>
      </span>
    </Link>
  );
}

export function Navbar() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    router.push("/");
    router.refresh();
  };

  const linkClass = (href: string) =>
    cn(
      "rounded-md px-3 py-2 text-sm font-medium transition-colors",
      pathname === href
        ? "bg-primary/10 text-primary"
        : "text-muted-foreground hover:bg-muted hover:text-foreground",
    );

  const publicLinks = [
    { href: "/", label: "Home" },
    { href: "/courses", label: "Courses" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <BrandLink />

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {publicLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={linkClass(item.href)}
            >
              {item.label}
            </Link>
          ))}

          {!isLoading && user ? (
            <>
              <Link
                href={dashboardPath(user.role)}
                className={linkClass(dashboardPath(user.role))}
              >
                <span className="inline-flex items-center gap-1.5">
                  <LayoutDashboard className="size-4" aria-hidden="true" />
                  Dashboard
                </span>
              </Link>
              <div className="ml-3 flex items-center gap-2.5 border-l border-border pl-4">
                <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {getInitials(user.name)}
                </span>
                <span className="hidden text-sm font-medium text-foreground lg:block">
                  {user.name.split(" ")[0]}
                </span>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="size-3.5" aria-hidden="true" />
                  Logout
                </Button>
              </div>
            </>
          ) : !isLoading ? (
            <div className="ml-3 flex items-center gap-2 border-l border-border pl-4">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Get Started</Button>
              </Link>
            </div>
          ) : (
            <div className="ml-4 h-8 w-32 animate-pulse rounded-md bg-muted" />
          )}
        </nav>

        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-lg border border-border text-foreground md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open ? (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-border bg-white px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {publicLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={linkClass(item.href)}
              >
                {item.label}
              </Link>
            ))}
            {!isLoading && user ? (
              <>
                <div className="mt-2 flex items-center gap-2 border-t border-border pt-3">
                  <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {getInitials(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.role}</p>
                  </div>
                </div>
                <Link
                  href={dashboardPath(user.role)}
                  onClick={() => setOpen(false)}
                  className={linkClass(dashboardPath(user.role))}
                >
                  Dashboard
                </Link>
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  className="mt-1 w-full justify-start"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Logout
                </Button>
              </>
            ) : !isLoading ? (
              <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
                <Link href="/login" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Login
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setOpen(false)}>
                  <Button className="w-full">Get Started</Button>
                </Link>
              </div>
            ) : null}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
