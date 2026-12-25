import { type NextRequest, NextResponse } from "next/server";

const protectedPrefixes = ["/student", "/instructor", "/admin"];

// Next.js 16 proxy convention (replaces the deprecated middleware.ts).
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isProtected = protectedPrefixes.some((prefix) =>
    pathname.startsWith(prefix),
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  // Only check cookie presence here (edge-friendly).
  // Real auth/role verification happens on the backend and in DashboardLayout.
  const token = request.cookies.get("skillup_token")?.value;

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/student/:path*", "/instructor/:path*", "/admin/:path*"],
};
