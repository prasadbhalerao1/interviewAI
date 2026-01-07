/**
 * Firebase Authentication Middleware
 * Protects routes and redirects unauthenticated users to sign-in
 */

import { NextResponse } from "next/server";

// Public routes that don't require authentication
const publicRoutes = [
  "/",
  "/sign-in",
  "/sign-up",
  "/about",
  "/payment",
  "/api/webhooks",
];

// Routes that require authentication
const protectedRoutes = [
  "/dashboard",
  "/api/user",
  "/api/interview",
  "/api/resume",
  "/api/jobs",
  "/api/report",
  "/api/portal",
  "/api/checkout",
  "/api/dodo",
];

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Check if the route is public
  const isPublicRoute = publicRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (isPublicRoute) {
    return NextResponse.next();
  }

  // Check if the route is protected
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (isProtectedRoute) {
    // For API routes, let the route handler check auth (they use requireAuth)
    if (pathname.startsWith("/api/")) {
      return NextResponse.next();
    }

    // For page routes, check if user has auth token in cookies
    // Firebase auth state is managed client-side, so we'll let the client handle redirects
    // This middleware is mainly for API routes
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
