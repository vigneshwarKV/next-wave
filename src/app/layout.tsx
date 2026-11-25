import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";

/*
 * Fonts. The main font is SF Pro, Apple's system font: Apple devices show it (Safari and Chrome), and
 * every other device falls back to Inter, the closest open match. Headings are SF Pro Display Semibold,
 * with accent words filled with the spectrum (.accent); the NEXTWAVE wordmark is SF Pro too, letter-spaced.
 * JetBrains Mono is for code in articles only. Roles are set in globals.css (--f-*).
 */
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jetbrainsMono = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.name, template: `%s · ${SITE.name}` },
  description: SITE.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
