"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { SITE } from "@/lib/site";
import styles from "./signin.module.css";

export function GoogleButton({ next }: { next?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setBusy(true);
    setError(null);
    const callback = new URL("/auth/callback", window.location.origin);
    if (next) callback.searchParams.set("next", next);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: callback.toString(),
        // Pre-selects the workspace in Google's account chooser. Enforced server-side too.
        queryParams: { hd: SITE.allowedEmailDomain, prompt: "select_account" },
      },
    });
    if (error) {
      setError(error.message);
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className={styles.gbtn} onClick={signIn} disabled={busy}>
        <span aria-hidden="true" className={styles.g}>
          G
        </span>
        {busy ? "Redirecting to Google…" : "Continue with Google"}
      </button>
      {error && (
        <p role="alert" style={{ margin: 0, fontSize: "var(--t-small)", color: "#991B1B" }}>
          {error}
        </p>
      )}
    </>
  );
}
