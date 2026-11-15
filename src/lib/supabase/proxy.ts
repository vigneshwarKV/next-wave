import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { PUBLIC_PATH_PREFIXES, isAllowedEmail } from "@/lib/site";
import { supabaseEnv } from "./env";

function isPublic(pathname: string) {
  return PUBLIC_PATH_PREFIXES.some((p) => pathname === p.replace(/\/$/, "") || pathname.startsWith(p));
}

/**
 * Refreshes the Supabase session cookie and gates every non-public route.
 * This is the optimistic check; people data is also protected by RLS.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, key } = supabaseEnv();

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  // Don't run code between createServerClient and getClaims (see @supabase/ssr docs).
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const { pathname, search } = request.nextUrl;

  if (isPublic(pathname)) {
    // Signed-in users don't need the sign-in page.
    if (claims && pathname === "/signin" && isAllowedEmail(claims.email as string | undefined)) {
      return redirectKeepingCookies(request, response, "/");
    }
    return response;
  }

  if (!claims) {
    const to = new URL("/signin", request.url);
    if (pathname !== "/") to.searchParams.set("next", pathname + search);
    return redirectKeepingCookies(request, response, to);
  }

  if (!isAllowedEmail(claims.email as string | undefined)) {
    await supabase.auth.signOut();
    return redirectKeepingCookies(request, response, "/signin?error=domain");
  }

  return response;
}

function redirectKeepingCookies(request: NextRequest, from: NextResponse, to: string | URL) {
  const redirect = NextResponse.redirect(typeof to === "string" ? new URL(to, request.url) : to);
  from.cookies.getAll().forEach((c) => redirect.cookies.set(c));
  from.headers.forEach((v, k) => {
    if (k.toLowerCase() !== "location" && k.toLowerCase() !== "set-cookie") redirect.headers.set(k, v);
  });
  return redirect;
}
