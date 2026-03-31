import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_ROUTES = [
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/password-reset-otp",
  "/verify-otp",
  "/set-password",
  "/account-created",
];

const PROTECTED_ROUTE_PREFIXES = ["/msbl", "/mwml", "/trustees", "/dashboard"];

const DEFAULT_AUTHENTICATED_ROUTE = "/msbl";
const DEFAULT_UNAUTHENTICATED_ROUTE = "/sign-in";

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function hasValidToken(request: NextRequest): boolean {
  const accessToken = request.cookies.get("access_token")?.value;
  const refreshToken = request.cookies.get("refresh_token")?.value;

  return !!(accessToken || refreshToken);
}

export function proxy(request: NextRequest) {
  // const { pathname } = request.nextUrl;

  // if (
  //   pathname.startsWith("/_next") ||
  //   pathname.startsWith("/api") ||
  //   pathname.startsWith("/images") ||
  //   pathname.includes(".")
  // ) {
  //   return NextResponse.next();
  // }

  // const isAuthenticated = hasValidToken(request);

  // if (isProtectedRoute(pathname) && !isAuthenticated) {
  //   const signInUrl = new URL(DEFAULT_UNAUTHENTICATED_ROUTE, request.url);
  //   signInUrl.searchParams.set("callbackUrl", pathname);
  //   return NextResponse.redirect(signInUrl);
  // }

  // if (isPublicRoute(pathname) && isAuthenticated) {
  //   const callbackUrl = request.nextUrl.searchParams.get("callbackUrl");
  //   const redirectUrl = new URL(
  //     callbackUrl || DEFAULT_AUTHENTICATED_ROUTE,
  //     request.url
  //   );
  //   return NextResponse.redirect(redirectUrl);
  // }

  // if (pathname === "/dashboard") {
  //   return NextResponse.redirect(
  //     new URL(DEFAULT_AUTHENTICATED_ROUTE, request.url)
  //   );
  // }

  // return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
