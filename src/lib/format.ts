const TZ = "Asia/Kolkata";

/** "2026-10-20" or ISO date-time → "20 Oct 2026" */
export function formatDate(iso: string) {
  return new Date(iso.length === 10 ? `${iso}T00:00:00+05:30` : iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: TZ,
  });
}

/** "Oct 2026" */
export function formatMonthYear(iso: string) {
  return new Date(iso.length === 10 ? `${iso}T00:00:00+05:30` : iso).toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: TZ,
  });
}

/** "Friday, 28 November" */
export function formatLongDay(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: TZ });
}

/** "Fri 27 Nov" (en-GB, no comma) */
export function formatShortDay(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: TZ });
}

/** "4:30 PM" */
export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: TZ });
}

/** { mon: "NOV", day: "28" } */
export function dateParts(iso: string) {
  const d = new Date(iso);
  return {
    mon: d.toLocaleDateString("en-GB", { month: "short", timeZone: TZ }).toUpperCase(),
    day: d.toLocaleDateString("en-GB", { day: "2-digit", timeZone: TZ }),
    dd_mm: `${d.toLocaleDateString("en-GB", { day: "2-digit", timeZone: TZ })}.${d.toLocaleDateString("en-GB", { month: "2-digit", timeZone: TZ })}`,
  };
}
