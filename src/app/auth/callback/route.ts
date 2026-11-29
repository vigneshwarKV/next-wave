import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isAllowedEmail } from "@/lib/site";
import { requestOrigin } from "@/lib/request-origin";

function safeNext(next: string | null) {
  // Only allow same-site relative paths.
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const origin = requestOrigin(request);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  if (!code) {
    return NextResponse.redirect(new URL("/signin?error=missing_code", origin));
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    // The "before user created" hook rejects non-KeyValue accounts with this status.
    const domainBlocked = /keyvalue|domain|not allowed/i.test(error.message);
    return NextResponse.redirect(new URL(`/signin?error=${domainBlocked ? "domain" : "auth"}`, origin));
  }

  const email = data.user?.email;
  if (!isAllowedEmail(email)) {
    await supabase.auth.signOut();
    const url = new URL("/signin", origin);
    url.searchParams.set("error", "domain");
    if (email) url.searchParams.set("email", email);
    return NextResponse.redirect(url);
  }

  return NextResponse.redirect(new URL(next, origin));
}
