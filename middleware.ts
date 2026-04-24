import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Public paths that don't require auth
  const publicPaths = ["/", "/login", "/admin-login", "/upload/"];
  const isPublicPath = publicPaths.some((p) => path.startsWith(p));

  if (isPublicPath) {
    return NextResponse.next();
  }

  // Check for auth cookie or header
  const authCookie = request.cookies.get("wedding_auth")?.value;

  // Protected routes
  if (path.startsWith("/admin") && path !== "/admin-login") {
    if (!authCookie) {
      return NextResponse.redirect(new URL("/admin-login", request.url));
    }
  }

  if (path.startsWith("/dashboard")) {
    if (!authCookie) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
};

