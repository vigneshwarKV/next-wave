import type { CSSProperties } from "react";
import styles from "./footer-wordmark.module.css";

/**
 * The big NEXTWAVE at the foot of every page: letters drawn from thin vertical wave lines that rise slowly,
 * soft grey at rest. On hover the spectrum fades in letter by letter and streams along the word.
 * Pure CSS; reduced motion keeps it still.
 */
export function FooterWordmark({ text }: { text: string }) {
  const letters = text.toUpperCase().split("");
  return (
    <div className={styles.word} aria-hidden="true">
      {letters.map((ch, i) => (
        <span key={i} className={styles.ink} style={{ "--i": i, "--n": letters.length } as CSSProperties}>
          {ch}
        </span>
      ))}
    </div>
  );
}
