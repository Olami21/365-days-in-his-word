
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_ROUTES = [
  "/",
  "/read",
  "/explore",
  "/partner",
  "/journal",
  "/search",
  "/study",
  "/prayer",
  "/profile",
  "/assessment",
  "/settings",
  "/reset-password",
];

function isProtectedRoute(pathname: string) {
  return PROTECTED_ROUTES.some((route) =>
    route === "/"
      ? pathname === "/"
      : pathname === route || pathname.startsWith(`${route}/`)
  );
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // Safely retrieve authentication claims.
  const { data, error } = await supabase.auth.getClaims();

  // Supabase may return null data when the session is unavailable.
  const claims = data?.claims ?? null;

  const isAuthenticated = !error && Boolean(claims);
  const pathname = request.nextUrl.pathname;

  if (!isAuthenticated && isProtectedRoute(pathname)) {
    const redirectUrl = request.nextUrl.clone();

    redirectUrl.pathname = "/login";
    redirectUrl.search = "";

    redirectUrl.searchParams.set(
      "next",
      `${pathname}${request.nextUrl.search}`
    );

    const response = NextResponse.redirect(redirectUrl);

    // Preserve refreshed authentication cookies.
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      response.cookies.set(cookie);
    });

    // Preserve relevant cache headers.
    const headersToCopy = [
      "cache-control",
      "expires",
      "pragma",
    ];

    headersToCopy.forEach((header) => {
      const value = supabaseResponse.headers.get(header);

      if (value) {
        response.headers.set(header, value);
      }
    });

    return response;
  }

  return supabaseResponse;
}
