import Link from "next/link";
import { BrandLink } from "./navbar";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <BrandLink />
          <p className="text-sm text-muted-foreground">
            Practical courses for real-world skills.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link href="/courses" className="hover:text-primary">
            Courses
          </Link>
          <Link href="/login" className="hover:text-primary">
            Login
          </Link>
          <Link href="/register" className="hover:text-primary">
            Create Account
          </Link>
        </div>
      </div>
      <div className="border-t border-border/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {year} SkillUp. All rights reserved.</p>
          <p>Built with Next.js, Express, Prisma & PostgreSQL.</p>
        </div>
      </div>
    </footer>
  );
}
