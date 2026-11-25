"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { ok: true; at: string } | { ok: false; error: string };

/** Joins the signed-in user (sets profiles.joined_at once). Safe to call twice. */
export async function joinNextWave(): Promise<ActionResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("join_nextwave");
  if (error) return { ok: false, error: "We couldn't add you just now. Try again in a moment." };
  revalidatePath("/", "layout");
  return { ok: true, at: data as string };
}

/** Records "I want to contribute" for the signed-in user (joining them first if needed). */
export async function expressContributorInterest(): Promise<ActionResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("express_contributor_interest");
  if (error) return { ok: false, error: "That didn't go through. Try again in a moment." };
  revalidatePath("/", "layout");
  return { ok: true, at: data as string };
}
