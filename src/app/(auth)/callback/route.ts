
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function getSafeRedirectUrl(next: string | null, origin: string) {
  try {
    const destination = new URL(next || "/", origin);

    if (destination.origin !== origin) {
      return new URL("/", origin);
    }

    return destination;
  } catch {
    return new URL("/", origin);
  }
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;

  const code = searchParams.get("code");
  const destination = getSafeRedirectUrl(
    searchParams.get("next"),
    origin
  );

  if (!code) {
    return NextResponse.redirect(
      new URL("/login?error=confirmation", origin)
    );
  }

  const response = NextResponse.redirect(destination);

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      new URL("/login?error=confirmation", origin)
    );
  }

  return response;
}
