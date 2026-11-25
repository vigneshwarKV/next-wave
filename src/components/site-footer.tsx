import Link from "next/link";
import { isLive } from "@/lib/features";
import { SITE } from "@/lib/site";
import { FooterWordmark } from "./footer-wordmark";

export function SiteFooter() {
  return (
    <footer style={{ position: "relative", zIndex: 1, overflow: "hidden", borderTop: "1px solid var(--line)" }}>
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "40px 24px 0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 24,
          flexWrap: "wrap",
        }}
      >
        <span style={{ fontSize: "var(--t-body)", color: "var(--ink-2)" }}>
          <strong style={{ color: "var(--ink)" }}>{SITE.name}</strong> · a community by the people of KeyValue
        </span>
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap", fontSize: "var(--t-body)" }}>
          {isLive("meetups") && (
            <Link href="/#meetup" style={{ textDecoration: "none" }}>
              Next meetup
            </Link>
          )}
          <Link href="/#about" style={{ textDecoration: "none" }}>
            Why NextWave
          </Link>
          <Link href="/#tiers" style={{ textDecoration: "none" }}>
            Tiers
          </Link>
          <Link href="/people" style={{ textDecoration: "none" }}>
            People
          </Link>
          {isLive("articles") && (
            <Link href="/articles" style={{ textDecoration: "none" }}>
              Articles
            </Link>
          )}
          {isLive("labz") ? (
            <Link href="/labz" style={{ textDecoration: "none" }}>
              Submit to Labz
            </Link>
          ) : (
            <Link href="/#benefits" style={{ textDecoration: "none" }}>
              Why join
            </Link>
          )}
        </div>
      </div>
      <FooterWordmark text={SITE.name} />
    </footer>
  );
}
