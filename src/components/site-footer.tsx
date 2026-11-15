import Link from "next/link";
import { SITE } from "@/lib/site";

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
        <span style={{ fontSize: 15, color: "var(--ink-2)" }}>
          <strong style={{ color: "var(--ink)" }}>{SITE.name}</strong> · a community by the people of KeyValue
        </span>
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap", fontSize: 15 }}>
          <Link href="/#meetup" style={{ textDecoration: "none" }}>
            Next meetup
          </Link>
          <Link href="/people" style={{ textDecoration: "none" }}>
            People
          </Link>
          <Link href="/articles" style={{ textDecoration: "none" }}>
            Articles
          </Link>
          <Link href="/labz" style={{ textDecoration: "none" }}>
            Submit to Labz
          </Link>
        </div>
      </div>
      <div
        aria-hidden="true"
        style={{
          maxWidth: 1360,
          margin: "40px auto -0.1em",
          padding: "0 24px",
          textAlign: "center",
          font: "700 clamp(36px, 11.5vw, 168px)/0.9 var(--f-display)",
          letterSpacing: "0.01em",
          background: "linear-gradient(90deg, #22D3EE, #8B5CF6, #EC4899, #8B5CF6, #22D3EE)",
          backgroundSize: "200% 100%",
          animation: "slide 12s linear infinite",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }}
      >
        {SITE.name.toUpperCase()}
      </div>
    </footer>
  );
}
