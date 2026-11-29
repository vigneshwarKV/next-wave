"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { LOCAL_MAIL_URL, SITE, isAllowedEmail } from "@/lib/site";

/**
 * DEV ONLY: magic-link login for local Supabase, so you can test without
 * Google OAuth credentials. Rendered only when IS_LOCAL_SUPABASE is true.
 */
export function DevEmailLogin({ next }: { next?: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    const address = email.trim().toLowerCase();
    if (!isAllowedEmail(address)) {
      setState("error");
      setMessage(`Use an @${SITE.allowedEmailDomain} address.`);
      return;
    }
    setState("sending");
    const callback = new URL("/auth/callback", window.location.origin);
    if (next) callback.searchParams.set("next", next);
    const { error } = await createClient().auth.signInWithOtp({
      email: address,
      options: { emailRedirectTo: callback.toString(), shouldCreateUser: true },
    });
    if (error) {
      setState("error");
      setMessage(error.message);
    } else {
      setState("sent");
    }
  }

  return (
    <form
      onSubmit={submit}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
        padding: 16,
        borderRadius: "var(--r-md)",
        border: "1px dashed #C4B5FD",
        background: "#F5F3FF",
      }}
    >
      <span style={{ font: "var(--t-label-font)", letterSpacing: ".06em", color: "#5B21B6" }}>
        DEV ONLY · LOCAL SUPABASE
      </span>
      <label htmlFor="dev-email" style={{ fontSize: "var(--t-small)", fontWeight: 600 }}>
        Email magic link
      </label>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          id="dev-email"
          type="email"
          required
          placeholder={`you@${SITE.allowedEmailDomain}`}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            flex: 1,
            minWidth: 0,
            height: 44,
            padding: "0 12px",
            borderRadius: "var(--r-md)",
            border: "1px solid #D9D8E0",
            font: "400 var(--t-body) var(--f-sans)",
            background: "#fff",
          }}
        />
        <button type="submit" className="btn btn-sm" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send link"}
        </button>
      </div>
      {state === "sent" && (
        <p style={{ margin: 0, fontSize: "var(--t-small)", lineHeight: 1.5, color: "var(--ink-2)" }}>
          Link sent. Open{" "}
          <a href={LOCAL_MAIL_URL} target="_blank" rel="noreferrer">
            the local mailbox
          </a>{" "}
          in this browser and click it.
        </p>
      )}
      {state === "error" && (
        <p role="alert" style={{ margin: 0, fontSize: "var(--t-small)", color: "#991B1B" }}>
          {message}
        </p>
      )}
    </form>
  );
}
