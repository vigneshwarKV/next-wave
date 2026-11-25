import type { Metadata } from "next";
import { Suspense } from "react";
import { AlertIcon } from "@/components/icons";
import { LogoMark, WaveBars, Wordmark } from "@/components/logo";
import { IS_LOCAL_SUPABASE, SITE } from "@/lib/site";
import { DevEmailLogin } from "./dev-email-login";
import { GoogleButton } from "./google-button";
import styles from "./signin.module.css";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage({ searchParams }: PageProps<"/signin">) {
  return (
    <div className={styles.wrap}>
      <section className={styles.brand}>
        <div className={styles.aur} aria-hidden="true" />
        <div className={styles.grid} aria-hidden="true" />

        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 12 }}>
          <LogoMark size={28} />
          <Wordmark size={18} />
        </div>

        <div style={{ position: "relative", maxWidth: 520 }}>
          <div style={{ marginBottom: 24 }}>
            <WaveBars />
          </div>
          <h1 className={styles.h1}>
            Catch the
            <br />
            <span className={styles.h1em}>next wave.</span>
          </h1>
          <p className={styles.lede}>Learn, share and build with the people who make things at KeyValue.</p>
        </div>

        <div className={styles.foot}>A community by the people of KeyValue</div>
      </section>

      <section className={styles.form}>
        <div className={`${styles.card} rise`}>
          <div>
            <div className={styles.welcome}>WELCOME</div>
            <h2 className={styles.h2}>
              Sign in to Next<span className="serif-i">Wave</span>
            </h2>
            <p className={styles.hint}>Use your @{SITE.allowedEmailDomain} Google account.</p>
          </div>

          <Suspense fallback={<GoogleButton />}>
            <SignInForm searchParams={searchParams} />
          </Suspense>

          <p style={{ margin: 0, fontSize: "var(--t-small)", lineHeight: 1.55, color: "var(--muted)" }}>
            Trouble signing in? Ping{" "}
            <a href={SITE.slackHelpUrl} style={{ textDecoration: "none", fontWeight: 600 }}>
              {SITE.slackHelpChannel}
            </a>{" "}
            on Slack.
          </p>
        </div>
      </section>
    </div>
  );
}

async function SignInForm({ searchParams }: { searchParams: PageProps<"/signin">["searchParams"] }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const error = one(sp.error);
  const email = one(sp.email);
  const next = one(sp.next);

  return (
    <>
      {error === "domain" && (
        <div className={styles.err} role="alert">
          <AlertIcon width={20} height={20} stroke="#B91C1C" style={{ flex: "none", marginTop: 1 }} />
          <span style={{ fontSize: "var(--t-small)", lineHeight: 1.5, color: "#7F1D1D" }}>
            <strong style={{ color: "#991B1B" }}>
              {email ? `${email} isn't a KeyValue account.` : "That isn't a KeyValue account."}
            </strong>
            <br />
            {SITE.name} is only open to <strong>@{SITE.allowedEmailDomain}</strong> emails. Sign in again with your work account.
          </span>
        </div>
      )}
      {error && error !== "domain" && (
        <div className={styles.err} role="alert">
          <AlertIcon width={20} height={20} stroke="#B91C1C" style={{ flex: "none", marginTop: 1 }} />
          <span style={{ fontSize: "var(--t-small)", lineHeight: 1.5, color: "#7F1D1D" }}>
            <strong style={{ color: "#991B1B" }}>Sign-in didn&apos;t complete.</strong>
            <br />
            Please try again.
          </span>
        </div>
      )}
      <GoogleButton next={next} />
      {IS_LOCAL_SUPABASE && <DevEmailLogin next={next} />}
    </>
  );
}
