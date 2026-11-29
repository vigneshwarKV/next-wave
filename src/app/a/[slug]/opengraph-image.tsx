import { ImageResponse } from "next/og";
import { loadArticle, loadArticles } from "@/lib/content/load";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name} article`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return loadArticles().map((a) => ({ slug: a.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = loadArticle(slug);
  const title = article?.title ?? SITE.name;
  const authors = article?.authors.map((a) => a.name).join(", ") ?? "";
  const accent = article?.accent ?? "#8B5CF6";
  const kind = article?.kind === "labz" ? "LABZ" : "ARTICLE";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#0D0C14",
          color: "#fff",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -160,
            top: -200,
            width: 640,
            height: 640,
            borderRadius: 9999,
            background: `radial-gradient(circle at 35% 35%, #FFE2B0 0%, #FF7EB0 30%, ${accent} 62%, #211A3D 88%)`,
            opacity: 0.85,
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, fontWeight: 700, letterSpacing: 4 }}>
          <span>NEXT</span>
          <span style={{ marginLeft: -16, color: "#C4B5FD" }}>WAVE</span>
          <span style={{ marginLeft: 24, fontSize: 20, color: "#A9A8B6", letterSpacing: 3 }}>{kind}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28, maxWidth: 940 }}>
          <div style={{ fontSize: title.length > 60 ? 60 : 76, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2 }}>{title}</div>
          <div style={{ fontSize: 28, color: "#C9C7D6" }}>{authors}</div>
        </div>
        <div
          style={{
            height: 8,
            borderRadius: 8,
            background: "linear-gradient(90deg, #0A84FF, #BF5AF2, #FF375F, #FF9F0A)",
          }}
        />
      </div>
    ),
    size,
  );
}
