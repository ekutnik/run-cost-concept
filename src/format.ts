/** Numbers as the page shows them (spec section 6). */

const numbers = new Intl.NumberFormat("en-GB");
const percent = new Intl.NumberFormat("en-GB", {
  style: "percent",
  maximumFractionDigits: 0,
});

/** 8053 → "8,053". */
export function formatCredits(value: number): string {
  return numbers.format(value);
}

/**
 * 700, 1200 → "700 – 1,200": an en dash with a space either side. The
 * spaces are no-break spaces (U+00A0), and a word joiner (U+2060) after the
 * dash stops the break browsers otherwise allow there, so a range never wraps.
 */
export function formatRange(low: number, high: number): string {
  return `${formatCredits(low)}\u00a0–\u2060\u00a0${formatCredits(high)}`;
}

/** 1507 of 10000 → "15%". */
export function formatShare(part: number, whole: number): string {
  return percent.format(part / whole);
}

/** Whole seconds, at least 1: 16000 → "16 s". */
export function formatSeconds(ms: number): string {
  return `${String(Math.max(1, Math.round(ms / 1_000)))} s`;
}

const clock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
});

/** A clock reading as local time, HH:MM: "00:58". */
export function formatClock(at: number): string {
  return clock.format(at);
}
