"use client";

import { useEffect, useRef } from "react";
import styles from "../home.module.css";

/**
 * The hero's mouse-follow grid: a violet copy of the backdrop grid, masked to a
 * soft circle around the pointer while it moves over the element `targetId`.
 * Positioned from the same origin as <Backdrop> so the lines align.
 */
export function GridHighlight({ targetId }: { targetId: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = ref.current;
    const target = document.getElementById(targetId);
    if (!layer || !target) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      const { clientX, clientY } = e;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = layer.getBoundingClientRect();
        layer.style.setProperty("--mx", `${Math.round(clientX - r.left)}px`);
        layer.style.setProperty("--my", `${Math.round(clientY - r.top)}px`);
      });
    };
    target.addEventListener("pointermove", onMove);
    return () => {
      target.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [targetId]);

  return (
    <div aria-hidden="true" className={styles.gridhiWrap}>
      <div ref={ref} className={styles.gridhi} />
      <div className={styles.gridhiFade} />
    </div>
  );
}
