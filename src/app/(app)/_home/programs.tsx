import Link from "next/link";
import { Suspense, type CSSProperties, type ReactNode } from "react";
import { ArrowUpRightIcon } from "@/components/icons";
import styles from "../home.module.css";
import { SquadFace, SquadFaceFallback, Talkers, TalkersFallback } from "./people";

/** "Our programs" bento — each card's illustration is pure CSS/SVG animation. */

const v = (vars: Record<string, string>) => vars as CSSProperties;

const STAR = "M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z";

function Card({
  href,
  title,
  desc,
  ill,
  illStyle,
  className = "",
}: {
  href: string;
  title: string;
  desc: string;
  ill: ReactNode;
  illStyle: CSSProperties;
  className?: string;
}) {
  return (
    <Link className={`${styles.card} ${className}`} href={href}>
      <div className={styles.ill} aria-hidden="true" style={illStyle}>
        {ill}
      </div>
      <div className={styles.txt}>
        <span className={styles.cardTitle}>
          {title}
          <ArrowUpRightIcon className={styles.go} width={24} height={24} />
        </span>
        <span className={styles.cardDesc}>{desc}</span>
      </div>
    </Link>
  );
}

function LabzArt() {
  const nodes: [number, number, number, string, string][] = [
    [100, 52, 9, "#5EEAD4", "0s"],
    [142, 76, 7, "#BEF264", ".35s"],
    [142, 124, 8, "#5EEAD4", ".7s"],
    [100, 148, 9, "#A7F3D0", "1.05s"],
    [58, 124, 7, "#BEF264", "1.4s"],
    [58, 76, 8, "#5EEAD4", "1.75s"],
    [100, 100, 13, "#fff", "2.1s"],
    [176, 56, 5, "#BEF264", ".4s"],
    [26, 146, 5, "#5EEAD4", "1.2s"],
    [100, 18, 4, "#A7F3D0", "2s"],
  ];
  return (
    <>
      <div className={styles.dotgrid} style={{ backgroundImage: "radial-gradient(rgba(94,234,212,.16) 1px, transparent 1.5px)" }} />
      {/* molecule */}
      <svg className={styles.mol} viewBox="0 0 200 200">
        <defs>
          <radialGradient id="home-molglow">
            <stop stopColor="#5EEAD4" stopOpacity=".35" />
            <stop offset="1" stopColor="#5EEAD4" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="100" cy="100" r="96" fill="url(#home-molglow)" />
        <g className={styles.molOrbit}>
          <ellipse cx="100" cy="100" rx="94" ry="34" fill="none" stroke="rgba(94,234,212,.25)" strokeWidth="1" />
          <circle cx="194" cy="100" r="3.5" fill="#BEF264" />
        </g>
        <g className={styles.molSpin}>
          <g stroke="rgba(167,243,208,.55)" strokeWidth="2" strokeLinecap="round">
            <line x1="100" y1="52" x2="142" y2="76" />
            <line x1="142" y1="76" x2="142" y2="124" />
            <line x1="142" y1="124" x2="100" y2="148" />
            <line x1="100" y1="148" x2="58" y2="124" />
            <line x1="58" y1="124" x2="58" y2="76" />
            <line x1="58" y1="76" x2="100" y2="52" />
            <line x1="100" y1="100" x2="100" y2="52" strokeDasharray="3 4" />
            <line x1="100" y1="100" x2="142" y2="124" strokeDasharray="3 4" />
            <line x1="100" y1="100" x2="58" y2="124" strokeDasharray="3 4" />
            <line x1="142" y1="76" x2="176" y2="56" />
            <line x1="58" y1="124" x2="26" y2="146" />
            <line x1="100" y1="52" x2="100" y2="18" />
          </g>
          {nodes.map(([cx, cy, r, fill, d], i) => (
            <circle key={i} className={styles.molNode} style={{ animationDelay: d }} cx={cx} cy={cy} r={r} fill={fill} />
          ))}
        </g>
      </svg>
      <svg width="130" height="170" viewBox="0 0 130 170" style={{ position: "absolute", right: 70, bottom: 16, overflow: "visible" }}>
        <defs>
          <clipPath id="home-flaskclip">
            <path d="M50 12h30v50l38 78a14 14 0 0 1-12.6 20H24.6A14 14 0 0 1 12 140l38-78z" />
          </clipPath>
          <linearGradient id="home-liq" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5EEAD4" />
            <stop offset="1" stopColor="#0D9488" />
          </linearGradient>
        </defs>
        <g clipPath="url(#home-flaskclip)">
          <g className={styles.wv}>
            <path
              d="M-130 104 q16.25 -9 32.5 0 t32.5 0 t32.5 0 t32.5 0 t32.5 0 t32.5 0 t32.5 0 t32.5 0 V180 H-130z"
              fill="url(#home-liq)"
              opacity=".92"
            />
          </g>
        </g>
        <path
          d="M50 12h30v50l38 78a14 14 0 0 1-12.6 20H24.6A14 14 0 0 1 12 140l38-78z"
          fill="rgba(94,234,212,.06)"
          stroke="#5EEAD4"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M44 12h42" stroke="#5EEAD4" strokeWidth="3" strokeLinecap="round" />
        <path d="M28 120 l8 -16" stroke="rgba(255,255,255,.35)" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className={styles.bub} style={{ right: 128, bottom: 50, width: 10, height: 10 }} />
      <span className={styles.bub} style={{ right: 140, bottom: 44, width: 7, height: 7, animationDelay: ".9s" }} />
      <span className={styles.bub} style={{ right: 118, bottom: 40, width: 8, height: 8, animationDelay: "1.7s", background: "#BEF264" }} />
    </>
  );
}

function SpotlightArt() {
  return (
    <>
      <div className={styles.bmL} />
      <div className={styles.bmR} />
      <svg width="150" height="150" viewBox="0 0 24 24" fill="rgba(196,181,253,.07)" style={{ position: "absolute", left: "50%", top: 40, marginLeft: -75 }}>
        <path d={STAR} />
      </svg>
      {/* AI chat window */}
      <div className={styles.aiw}>
        <div className={styles.aiwH}>
          <span className={styles.aiwDot} />
          <span className={styles.aiwDot} />
          <span className={styles.aiwDot} />
          <span className={styles.aiwModel}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="#C4B5FD">
              <path d={STAR} />
            </svg>
            <i />
          </span>
        </div>
        <div className={styles.aiwU}>
          <span />
        </div>
        <div className={styles.aiwA}>
          <span className={styles.aiwAv}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="#fff">
              <path d={STAR} />
            </svg>
          </span>
          <span className={styles.aiwLines}>
            <span className={styles.tl} style={{ ...v({ "--w": "100%" }), background: "rgba(233,228,255,.55)" }} />
            <span className={styles.tl} style={{ ...v({ "--w": "86%" }), background: "rgba(233,228,255,.4)", animationDelay: ".5s" }} />
            <span
              className={styles.tl}
              style={{ ...v({ "--w": "54%" }), background: "linear-gradient(90deg, #A78BFA, #F472B6)", animationDelay: "1s" }}
            />
          </span>
        </div>
        <div className={styles.aiwIn}>
          <i />
          <span className={styles.aiwSend}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </span>
        </div>
      </div>
      <svg className={styles.tw} width="14" height="14" viewBox="0 0 24 24" fill="#fff" style={{ left: "26%", top: "34%" }}>
        <path d={STAR} />
      </svg>
      <svg className={styles.tw} width="10" height="10" viewBox="0 0 24 24" fill="#F9A8D4" style={{ right: "24%", top: "26%", animationDelay: "1.1s" }}>
        <path d={STAR} />
      </svg>
    </>
  );
}

function ChaiArt() {
  return (
    <>
      <span
        className={styles.blurOrb}
        style={{ width: 60, height: 60, left: "18%", top: "60%", background: "#FDBA74", opacity: 0.25, filter: "blur(14px)" }}
      />
      <span
        className={styles.blurOrb}
        style={{ width: 40, height: 40, right: "16%", top: "18%", background: "#FB923C", opacity: 0.3, filter: "blur(12px)" }}
      />
      <svg width="120" height="160" viewBox="0 0 120 160" style={{ position: "absolute", left: "50%", bottom: 10, marginLeft: -60 }}>
        <g fill="none" stroke="#FDBA74" strokeWidth="3" strokeLinecap="round">
          <path className={styles.stm} d="M44 52c-6-8 6-14 0-24" />
          <path className={styles.stm} style={{ animationDelay: "1s" }} d="M60 52c-6-8 6-14 0-24" />
          <path className={styles.stm} style={{ animationDelay: "2s" }} d="M76 52c-6-8 6-14 0-24" />
        </g>
        <path d="M28 62h64l-7 78a8 8 0 0 1-8 7H43a8 8 0 0 1-8-7z" fill="rgba(255,247,237,.08)" stroke="#FFF7ED" strokeWidth="2.5" />
        <path d="M33 80h54l-6 59a6 6 0 0 1-6 5H45a6 6 0 0 1-6-5z" fill="#C2410C" />
        <path d="M33 80h54l-1 9H34z" fill="#FDBA74" opacity=".75" />
        <path d="M38 96l3 34" stroke="rgba(255,255,255,.3)" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span
        className={styles.typing}
        style={{ left: 18, top: 26, padding: "12px 14px", background: "rgba(255,247,237,.12)", border: "1px solid rgba(253,186,116,.25)" }}
      >
        <span />
        <span />
        <span />
      </span>
      <span
        style={{
          position: "absolute",
          right: 18,
          top: 58,
          display: "flex",
          flexDirection: "column",
          gap: 6,
          width: 92,
          padding: 12,
          borderRadius: "16px 16px 4px 16px",
          background: "rgba(253,186,116,.9)",
          animation: "bobs 4.6s ease-in-out -2s infinite",
        }}
      >
        <span style={{ height: 6, borderRadius: 3, background: "rgba(28,20,16,.55)" }} />
        <span style={{ height: 6, width: "70%", borderRadius: 3, background: "rgba(28,20,16,.55)" }} />
      </span>
    </>
  );
}

const LOGO_BARS: [number, number][] = [
  [27, 10],
  [19, 26],
  [10, 44],
  [17, 30],
  [24, 16],
  [14, 36],
  [21, 22],
];

/** A classroom: screen with a live chart + laser pointer, sticky notes, three laptops, a chai. */
function SessionsArt() {
  const bars: [number, number, number, string, string][] = [
    [120, 74, 22, "#38BDF8", "0s"],
    [138, 60, 36, "#818CF8", ".25s"],
    [156, 68, 28, "#38BDF8", ".5s"],
    [174, 50, 46, "#F9A8D4", ".75s"],
    [192, 56, 40, "#818CF8", "1s"],
  ];
  return (
    <>
      <div className={styles.dotgrid} style={{ backgroundImage: "radial-gradient(rgba(147,197,253,.14) 1px, transparent 1.5px)" }} />
      <svg viewBox="0 0 340 230" preserveAspectRatio="xMidYMid meet" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <defs>
          <radialGradient id="home-scrglow" cx=".5" cy=".4" r=".6">
            <stop stopColor="#60A5FA" stopOpacity=".35" />
            <stop offset="1" stopColor="#60A5FA" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="home-nwg-s" x1="4" y1="0" x2="60" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#22D3EE" />
            <stop offset=".55" stopColor="#8B5CF6" />
            <stop offset="1" stopColor="#EC4899" />
          </linearGradient>
        </defs>
        <ellipse cx="170" cy="70" rx="150" ry="80" fill="url(#home-scrglow)" />
        {/* projector screen */}
        <rect x="166" y="8" width="8" height="6" rx="2" fill="#3A4C6B" />
        <rect x="86" y="13" width="168" height="4" rx="2" fill="#3A4C6B" />
        <rect x="92" y="17" width="156" height="94" rx="4" fill="#0F1E33" stroke="#2B3B55" strokeWidth="1.5" />
        <rect x="104" y="28" width="58" height="6" rx="3" fill="#E0E7FF" opacity=".85" />
        <rect x="104" y="40" width="38" height="4" rx="2" fill="#4B6584" />
        {bars.map(([x, y, h, fill, d], i) => (
          <rect key={i} className={styles.cbar} style={{ animationDelay: d }} x={x} y={y} width="11" height={h} rx="2" fill={fill} />
        ))}
        <line x1="114" y1="96.5" x2="214" y2="96.5" stroke="#2B3B55" strokeWidth="1" />
        <rect x="218" y="52" width="22" height="44" rx="3" fill="rgba(249,168,212,.12)" stroke="rgba(249,168,212,.4)" />
        <circle className={styles.laser} cx="196" cy="48" r="3" fill="#F87171" />
        {/* sticky notes + flip chart */}
        <rect x="270" y="26" width="24" height="24" rx="2" fill="#FCD34D" transform="rotate(-6 282 38)" />
        <rect x="298" y="36" width="24" height="24" rx="2" fill="#F9A8D4" transform="rotate(5 310 48)" />
        <rect x="276" y="60" width="24" height="24" rx="2" fill="#5EEAD4" transform="rotate(3 288 72)" />
        <rect x="22" y="40" width="44" height="58" rx="3" fill="#1A2B47" stroke="#2B3B55" />
        <path d="M30 54h28M30 64h20M30 74h24M30 84h14" stroke="#4B6584" strokeWidth="3" strokeLinecap="round" />
        {/* desk + laptops with the NextWave mark */}
        <rect x="6" y="190" width="328" height="12" rx="6" fill="#22314A" />
        {[18, 128, 238].map((x, i) => (
          <g key={x}>
            <rect x={x} y="132" width="84" height="54" rx="7" fill="#17253D" stroke="#3A4C6B" strokeWidth="1.5" />
            <rect x={x + 3} y="135" width="78" height="20" rx="5" fill="rgba(147,197,253,.05)" />
            <g transform={`translate(${x + 30} 147) scale(.38)`} className={styles.lglow} style={{ animationDelay: `${i * 0.6}s` }}>
              <g fill="url(#home-nwg-s)">
                {LOGO_BARS.map(([y, h], j) => (
                  <rect key={j} x={4 + j * 8} y={y} width="5" height={h} rx="2.5" />
                ))}
              </g>
            </g>
            <rect x={x - 6} y="186" width="96" height="6" rx="3" fill="#3A4C6B" />
          </g>
        ))}
        {/* chai */}
        <g transform="translate(110 168)">
          <path d="M0 4h12l-1.5 16a2 2 0 0 1-2 2H3.5a2 2 0 0 1-2-2z" fill="#FDBA74" />
          <path d="M12 8h2.5a3 3 0 0 1 0 6H12" fill="none" stroke="#FDBA74" strokeWidth="1.6" />
          <path className={styles.stm} d="M4 0c-2-3 2-4 0-7M8 0c-2-3 2-4 0-7" fill="none" stroke="#FDBA74" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      </svg>
    </>
  );
}

function TableTalksArt() {
  return (
    <div style={{ position: "absolute", left: "50%", top: "50%", width: 200, height: 200, margin: "-100px 0 0 -100px" }}>
      <span
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 108,
          height: 108,
          margin: "-54px 0 0 -54px",
          borderRadius: "50%",
          background: "radial-gradient(circle at 35% 30%, #4A3A55, #1A1320)",
          boxShadow: "0 14px 40px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.1)",
        }}
      />
      <svg width="64" height="44" viewBox="0 0 64 44" style={{ position: "absolute", left: "50%", top: "50%", margin: "-22px 0 0 -32px" }}>
        <g fill="none" stroke="#F9A8D4" strokeWidth="1.5">
          <path d="M32 12v8M16 26v-6h32v6" />
        </g>
        <rect x="22" y="2" width="20" height="10" rx="3" fill="#F9A8D4" />
        <rect x="6" y="26" width="20" height="10" rx="3" fill="none" stroke="#C4B5FD" strokeWidth="1.5" />
        <rect x="38" y="26" width="20" height="10" rx="3" fill="none" stroke="#5EEAD4" strokeWidth="1.5" />
      </svg>
      <Suspense fallback={<TalkersFallback />}>
        <Talkers />
      </Suspense>
    </div>
  );
}

function Face({ index, size }: { index: number; size: number }) {
  return (
    <Suspense fallback={<SquadFaceFallback size={size} />}>
      <SquadFace index={index} size={size} />
    </Suspense>
  );
}

function SquadArt() {
  const bar = (width: number | string, height: number, background: string, extra?: CSSProperties) => (
    <span className={styles.bar2} style={{ width, height, background, ...extra }} />
  );
  const tile = (img: string, w1: string, w2: string) => (
    <span style={{ display: "flex", flexDirection: "column", gap: 6, padding: 8, borderRadius: 9, background: "#F5F4F0" }}>
      <span style={{ height: 34, borderRadius: 6, background: img }} />
      {bar(w1, 5, "#C9C8D3")}
      {bar(w2, 5, "#E6E5EC")}
    </span>
  );
  const row = (index: number, w1: string, w2: string, dot: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: 7, borderRadius: 12, background: "#fff" }}>
      <Face index={index} size={22} />
      <span style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1 }}>
        {bar(w1, 5, "#3D3D4A")}
        {bar(w2, 4, "#C9C8D3")}
      </span>
      <span style={{ width: 8, height: 8, borderRadius: "50%", background: dot }} />
    </div>
  );

  return (
    <div className={styles.squad} aria-hidden="true">
      <div className={styles.dotgrid} style={{ backgroundImage: "radial-gradient(rgba(196,181,253,.12) 1px, transparent 1.5px)" }} />
      <span
        className={styles.blurOrb}
        style={{ width: 260, height: 260, right: -60, bottom: -80, background: "#FF6FA8", opacity: 0.28, filter: "blur(70px)" }}
      />

      {/* website mock */}
      <div
        className={styles.mock}
        style={{
          ...v({ "--r": "-3deg" }),
          left: "5%",
          top: "9%",
          width: "64%",
          borderRadius: 14,
          overflow: "hidden",
          background: "#fff",
          boxShadow: "0 30px 70px rgba(0,0,0,.55)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6, height: 28, padding: "0 12px", background: "#EEEDF3" }}>
          {["#FF6FA8", "#FFB547", "#34D399"].map((c) => (
            <span key={c} style={{ width: 8, height: 8, borderRadius: "50%", background: c }} />
          ))}
          <span style={{ marginLeft: 10, flex: 1, height: 16, borderRadius: 8, background: "#fff" }} />
        </div>
        <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 16, height: 16, borderRadius: 5, background: "linear-gradient(135deg, #6D5BFF, #22D3EE)" }} />
            {bar(40, 6, "#D9D8E0")}
            {bar(30, 6, "#E6E5EC", { marginLeft: "auto" })}
            {bar(30, 6, "#E6E5EC")}
            <span style={{ width: 46, height: 16, borderRadius: 8, background: "#111118" }} />
          </div>
          <div
            style={{
              position: "relative",
              height: 92,
              borderRadius: 12,
              overflow: "hidden",
              background: "linear-gradient(120deg, #6D5BFF, #F0508C 60%, #FFB547)",
              padding: 16,
              display: "flex",
              flexDirection: "column",
              gap: 7,
            }}
          >
            {bar("62%", 11, "rgba(255,255,255,.95)")}
            {bar("44%", 11, "rgba(255,255,255,.95)")}
            {bar("30%", 6, "rgba(255,255,255,.6)", { marginTop: 4 })}
            <span
              style={{ position: "absolute", right: 14, bottom: 14, width: 54, height: 54, borderRadius: "50%", background: "rgba(255,255,255,.25)" }}
            />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
            {tile("#E0E7FF", "80%", "55%")}
            {tile("#FCE7F3", "70%", "50%")}
            {tile("#DDF7EC", "75%", "45%")}
          </div>
        </div>
      </div>

      {/* phone app mock */}
      <div
        className={`${styles.mock} ${styles.mockPhone}`}
        style={{
          ...v({ "--r": "5deg" }),
          right: "6%",
          top: "13%",
          width: 156,
          height: 316,
          animationDelay: "-2.5s",
          borderRadius: 32,
          background: "#0B0B12",
          padding: 7,
          border: "1px solid rgba(255,255,255,.14)",
          boxShadow: "0 34px 80px rgba(0,0,0,.6)",
        }}
      >
        <div
          style={{
            position: "relative",
            height: "100%",
            borderRadius: 26,
            overflow: "hidden",
            background: "#F5F4F0",
            display: "flex",
            flexDirection: "column",
            gap: 10,
            padding: "26px 12px 12px",
          }}
        >
          <span
            style={{ position: "absolute", left: "50%", top: 7, width: 46, height: 12, marginLeft: -23, borderRadius: 8, background: "#0B0B12" }}
          />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {bar(46, 5, "#A9A8B6")}
              {bar(64, 8, "#111118")}
            </span>
            <Face index={0} size={26} />
          </div>
          <div
            style={{
              borderRadius: 16,
              padding: 12,
              background: "linear-gradient(135deg, #111118, #3B2F7A)",
              color: "#fff",
              display: "flex",
              flexDirection: "column",
              gap: 4,
            }}
          >
            {bar(40, 5, "#C4B5FD")}
            {bar(34, 14, "#fff", { marginTop: 2 })}
            {bar(56, 4, "#6B6B8A")}
            <svg width="110" height="24" viewBox="0 0 110 24" style={{ maxWidth: "100%" }}>
              <path
                className={styles.chart}
                d="M0 20 L18 16 L34 18 L52 10 L70 12 L88 4 L110 6"
                fill="none"
                stroke="#22D3EE"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          {row(1, "70%", "45%", "#34D399")}
          {row(2, "60%", "40%", "#FFB547")}
          <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-around", padding: "8px 4px 2px", borderTop: "1px solid #E6E5EC" }}>
            {["#6D5BFF", "#D9D8E0", "#D9D8E0", "#D9D8E0"].map((c, i) => (
              <span key={i} style={{ width: 14, height: 14, borderRadius: 4, background: c }} />
            ))}
          </div>
        </div>
      </div>

      {/* dashboard card */}
      <div
        className={styles.mock}
        style={{
          ...v({ "--r": "2deg" }),
          left: "22%",
          bottom: "7%",
          width: 210,
          animationDelay: "-4.5s",
          borderRadius: 16,
          padding: 14,
          background: "rgba(18,16,38,.94)",
          border: "1px solid rgba(196,181,253,.25)",
          boxShadow: "0 24px 60px rgba(0,0,0,.5)",
          color: "#fff",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          {bar(70, 5, "#6B6B8A")}
          {bar(24, 5, "#6EE7B7")}
        </div>
        {bar(64, 16, "#fff", { marginTop: 8 })}
        <svg width="180" height="44" viewBox="0 0 180 44" style={{ marginTop: 8, display: "block", maxWidth: "100%" }}>
          <defs>
            <linearGradient id="home-dfill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8B7BFF" stopOpacity=".45" />
              <stop offset="1" stopColor="#8B7BFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 38 L22 30 L44 33 L66 22 L88 26 L110 14 L132 18 L154 8 L180 10 V44 H0z" fill="url(#home-dfill)" />
          <path
            className={styles.chart}
            d="M0 38 L22 30 L44 33 L66 22 L88 26 L110 14 L132 18 L154 8 L180 10"
            fill="none"
            stroke="#C4B5FD"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <svg className={styles.tw} width="14" height="14" viewBox="0 0 24 24" fill="#fff" style={{ left: "68%", top: "6%" }}>
        <path d={STAR} />
      </svg>
      <svg className={styles.tw} width="10" height="10" viewBox="0 0 24 24" fill="#22D3EE" style={{ right: "4%", bottom: "14%", animationDelay: "1.2s" }}>
        <path d={STAR} />
      </svg>
    </div>
  );
}

export function Programs() {
  return (
    <div className={styles.bento}>
      <Card
        className={styles.span2}
        href="/labz"
        title="Labz"
        desc="Share experiments, prototypes and research."
        illStyle={{ background: "radial-gradient(circle at 80% 120%, #115E59 0%, #0A1514 62%)" }}
        ill={<LabzArt />}
      />
      <Card
        href="/spotlight"
        title="AI Spotlight"
        desc="A weekly 30-minute session on AI."
        illStyle={{ background: "radial-gradient(ellipse at 50% 105%, #33255F 0%, #0E0A1A 68%)" }}
        ill={<SpotlightArt />}
      />
      <Card
        href="/chai-pe-charcha"
        title="Chai Pe Charcha"
        desc="Tea-time conversations on a set topic."
        illStyle={{ background: "radial-gradient(circle at 50% 115%, #9A3412 0%, #1C1410 66%)" }}
        ill={<ChaiArt />}
      />
      <Card
        href="/sessions"
        title="Sessions"
        desc="Hands-on workshops."
        illStyle={{ background: "radial-gradient(circle at 50% 120%, #1E3A8A 0%, #0A1322 66%)" }}
        ill={<SessionsArt />}
      />
      <Card
        href="/table-talks"
        title="Table Talks"
        desc="Small-group architecture discussions."
        illStyle={{ background: "radial-gradient(circle at 50% 50%, #3A1F38 0%, #120C14 68%)" }}
        ill={<TableTalksArt />}
      />

      <Link className={`${styles.card} ${styles.span3}`} href="/build" style={{ padding: 0 }}>
        <div className={styles.build}>
          <div className={styles.txt} style={{ padding: "16px 16px 16px 20px" }}>
            <span className={styles.buildTitle} style={{ font: "700 44px/1.05 var(--f-tight)", letterSpacing: "-0.035em" }}>
              Build a <span className={styles.accent}>Product</span>
            </span>
            <span style={{ fontSize: 17, lineHeight: 1.55, color: "var(--ink-3)", maxWidth: 400 }}>
              Team up across roles to solve a real problem and ship a product.
            </span>
            <span
              style={{
                marginTop: 8,
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                fontWeight: 600,
                fontSize: 15,
                color: "var(--accent)",
              }}
            >
              See what we&apos;ve built
              <ArrowUpRightIcon className={styles.go} width={18} height={18} strokeWidth={2} />
            </span>
          </div>
          <SquadArt />
        </div>
      </Link>
    </div>
  );
}
