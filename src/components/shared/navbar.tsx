"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";

function dashboardPath(role: string) {
  if (role === "ADMIN") return "/admin";
  if (role === "INSTRUCTOR") return "/instructor";
  return "/student";
}

export function Navbar() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    router.push("/");
    router.refresh();
  };

  const navLink = (href: string, label: string) => (
    <Link
      href={href}
      onClick={() => setOpen(false)}
      className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
    >
      {label}
    </Link>
  );

  return (
    <header className="border-b bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-xl font-bold text-slate-900">
          Skill<span className="text-teal-600">Up</span>
        </Link>

        <button
          type="button"
          className="rounded-md border p-2 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>

        <nav className="hidden items-center gap-6 md:flex">
          {navLink("/", "Home")}
          {navLink("/courses", "Courses")}

          {!isLoading && user ? (
            <>
              {navLink(dashboardPath(user.role), "Dashboard")}
              <span className="text-sm text-slate-500">
                Hi, {user.name.split(" ")[0]}
              </span>
              <Button variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : !isLoading ? (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                Login
              </Link>
              <Link href="/register">
                <Button>Get Started</Button>
              </Link>
            </>
          ) : null}
        </nav>
      </div>

      {open && (
        <div className="border-t px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLink("/", "Home")}
            {navLink("/courses", "Courses")}
            {!isLoading && user ? (
              <>
                {navLink(dashboardPath(user.role), "Dashboard")}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-left text-sm font-medium text-slate-600"
                >
                  Logout
                </button>
              </>
            ) : !isLoading ? (
              <>
                {navLink("/login", "Login")}
                {navLink("/register", "Register")}
              </>
            ) : null}
          </div>
        </div>
      )}
    </header>
  );
}
