import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const DASHBOARD_ROUTES = [
  "/dashboard",
  "/projects",
  "/leads",
  "/social-media",
  "/skills",
  "/cv",
  "/theme",
  "/domains",
  "/settings",
  "/whats-new",
];

const NON_PROFILE_ROUTES = new Set([
  "/",
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/claim",
  "/onboarding",
  "/inactive",
  "/milestone",
  "/page",
]);

function isDashboardPath(pathname) {
  return DASHBOARD_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

function isPublicUsernameRoute(pathname) {
  if (NON_PROFILE_ROUTES.has(pathname) || pathname.startsWith("/page/")) {
    return false;
  }
  if (isDashboardPath(pathname)) {
    return false;
  }
  const segments = pathname.split("/").filter(Boolean);
  return segments.length === 1;
}

function getCanonicalOrigin(request) {
  const configured =
    process.env.INTERNAL_APP_URL ||
    process.env.NEXTAUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL;
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // fall through
    }
  }
  return new URL(request.url).origin;
}

export async function proxy(request) {
  const { pathname, searchParams } = request.nextUrl;
  const canonicalOrigin = getCanonicalOrigin(request);

  // 0. Public /{username} route: check plan & quota status BEFORE page renders
  if (isPublicUsernameRoute(pathname)) {
    const username = decodeURIComponent(pathname.slice(1)).toLowerCase();
    if (username === "demo") {
      return NextResponse.next();
    }
    if (searchParams.get("inactive") === "1") {
      return NextResponse.rewrite(
        new URL(
          `/inactive?username=${encodeURIComponent(username)}`,
          request.url
        )
      );
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2500);
      const checkRes = await fetch(
        `${canonicalOrigin}/api/public/${encodeURIComponent(username)}?check=1`,
        { signal: controller.signal, cache: "no-store" }
      );
      clearTimeout(timeout);

      if (checkRes.ok) {
        const data = await checkRes.json();
        if (data?.notFound) {
          return NextResponse.rewrite(
            new URL(
              `/inactive?username=${encodeURIComponent(username)}&reason=not-found`,
              request.url
            )
          );
        }
        if (data?.inactive) {
          return NextResponse.rewrite(
            new URL(
              `/inactive?username=${encodeURIComponent(username)}`,
              request.url
            )
          );
        }
      }
    } catch {
      // Page route and API route still enforce subscription & quota independently
    }

    return NextResponse.next();
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const isAuthPage =
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";
  const isClaimPage = pathname === "/claim";
  const isOnboardingPage =
    pathname === "/onboarding" || pathname.startsWith("/onboarding/");
  const isProtectedDashboard = isDashboardPath(pathname);

  const isLocalHost =
    request.nextUrl.hostname === "localhost" ||
    request.nextUrl.hostname === "127.0.0.1";
  const safeRedirect = (destPath) =>
    NextResponse.redirect(
      new URL(destPath, isLocalHost ? request.url : canonicalOrigin)
    );

  // 1. Unauthenticated users cannot access /claim, /onboarding, or /dashboard/*
  if (!token?.id) {
    if (isClaimPage || isOnboardingPage || isProtectedDashboard) {
      return safeRedirect("/login");
    }
    return NextResponse.next();
  }

  const hasUsername = Boolean(token.username);
  const step =
    token.onboardingStep || (token.profileSetupCompleted ? "done" : "profile");
  const stepRoute =
    step === "social"
      ? "/onboarding/social"
      : step === "project"
        ? "/onboarding/project"
        : "/onboarding";

  // 2. Authenticated user without claimed username -> must go to /claim
  if (!hasUsername) {
    if (isProtectedDashboard || isOnboardingPage || isAuthPage) {
      return safeRedirect("/claim");
    }
    return NextResponse.next();
  }

  // 3. Username claimed, onboarding not completed -> guide through profile -> social -> project
  if (step !== "done") {
    if (isProtectedDashboard || isAuthPage || isClaimPage) {
      return safeRedirect(stepRoute);
    }
    return NextResponse.next();
  }

  // 4. Fully onboarded -> redirect away from auth/claim/onboarding pages to /dashboard
  if (isAuthPage || isClaimPage || isOnboardingPage) {
    return safeRedirect("/dashboard");
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|images|landing|.*\\..*).*)",
  ],
};
