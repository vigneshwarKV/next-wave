import type { ReactNode } from "react";

export function Callout({ children }: { children: ReactNode }) {
  return (
    <div style={{ padding: "16px 20px", borderRadius: 16, background: "#EEF2FF", color: "#312E81", fontSize: 16 }}>
      {children}
    </div>
  );
}
