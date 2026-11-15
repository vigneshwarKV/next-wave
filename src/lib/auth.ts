import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAllowedEmail } from "@/lib/site";
import { getPersonByEmail, type Person } from "@/lib/people";

export type CurrentUser = {
  userId: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  person: Person | null;
};

/**
 * The signed-in KeyValue user. Reads cookies, so call it from a component
 * rendered inside <Suspense>. Redirects to /signin when there's no valid session.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const email = (claims?.email as string | undefined)?.toLowerCase();

  if (!claims || !isAllowedEmail(email)) redirect("/signin");

  const meta = (claims.user_metadata ?? {}) as Record<string, string | undefined>;
  const person = await getPersonByEmail(email!).catch(() => null);

  return {
    userId: claims.sub,
    email: email!,
    name: person?.name ?? meta.full_name ?? meta.name ?? email!.split("@")[0],
    avatarUrl: person?.avatarUrl ?? meta.avatar_url ?? meta.picture ?? null,
    person,
  };
});
