"use client";

import { useSyncExternalStore } from "react";
import styles from "../home.module.css";

// Ticks every 30s. The snapshot is rounded to the minute so it stays stable between renders.
function subscribe(onChange: () => void) {
  const t = setInterval(onChange, 30_000);
  return () => clearInterval(t);
}
const getNow = () => Math.floor(Date.now() / 60_000) * 60_000;
const getServerNow = () => null;

const pad = (n: number) => String(n).padStart(2, "0");

/** Days / hours / minutes until `target`. Renders "--" until mounted (no clock on the server). */
export function Countdown({ target }: { target: string }) {
  const now = useSyncExternalStore(subscribe, getNow, getServerNow);
  const diff = now === null ? null : Math.max(0, Date.parse(target) - now);
  const parts =
    diff === null
      ? ["--", "--", "--"]
      : [pad(Math.floor(diff / 864e5)), pad(Math.floor(diff / 36e5) % 24), pad(Math.floor(diff / 6e4) % 60)];
  const label =
    diff === null
      ? "Time until the meetup"
      : diff === 0
        ? "The meetup is happening now"
        : `${parts[0]} days, ${parts[1]} hours and ${parts[2]} minutes until the meetup`;

  return (
    <div className={styles.cd} role="timer" aria-label={label}>
      {(["DAYS", "HOURS", "MINS"] as const).map((unit, i) => (
        <div key={unit} aria-hidden="true">
          <div className={styles.cdNum}>{parts[i]}</div>
          <div className={styles.cdLbl}>{unit}</div>
        </div>
      ))}
    </div>
  );
}
