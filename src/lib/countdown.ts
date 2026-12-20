import { EVENT_COUNTDOWN } from "../data/content";
import { $ } from "./dom";

/**
 * Event countdown timer.
 *
 * Target: 26 November, 9:00 AM Asia/Kolkata (from EVENT_COUNTDOWN in
 * src/data/content.ts). Because 26 Nov 2026 is already in the past today
 * (19 Dec 2026), the target rolls over to the NEXT 26 November
 * automatically — change the config in content.ts if you ever want a
 * different/fixed date.
 *
 * Deliberately calm (per the site's anti-clutter rules): numbers update
 * once a second with no pulsing/scaling tick animation.
 */

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** Current year in Asia/Kolkata (the event's timezone), via Intl. */
function yearInTimezone(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: EVENT_COUNTDOWN.timeZone,
    year: "numeric",
  }).formatToParts(date);
  const yearPart = parts.find((part) => part.type === "year");
  return yearPart ? Number.parseInt(yearPart.value, 10) : date.getFullYear();
}

/** The next 26 Nov 09:00 at the configured UTC offset, as an instant. */
export function getCountdownTarget(now: Date = new Date()): Date {
  const { month, day, hour, minute, utcOffset } = EVENT_COUNTDOWN;
  const build = (year: number): Date =>
    new Date(
      `${year}-${pad2(month)}-${pad2(day)}T${pad2(hour)}:${pad2(minute)}:00${utcOffset}`,
    );

  const thisYear = build(yearInTimezone(now));
  return thisYear.getTime() > now.getTime() ? thisYear : build(yearInTimezone(now) + 1);
}

function formatTargetDate(target: Date): string {
  const formatted = new Intl.DateTimeFormat("en-IN", {
    timeZone: EVENT_COUNTDOWN.timeZone,
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(target);
  // "26 November 2027, 9:00 am" -> "26 November 2027 · 9:00 AM IST"
  return `${formatted.replace(", ", " · ")}`.replace(/\bam\b/i, "AM").replace(/\bpm\b/i, "PM") + " IST";
}

/** Short form for the hero chip, e.g. "26 November · 9:00 AM" (no year/IST). */
function formatShortDate(target: Date): string {
  const formatted = new Intl.DateTimeFormat("en-IN", {
    timeZone: EVENT_COUNTDOWN.timeZone,
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(target);
  return formatted
    .replace(", ", " · ")
    .replace(/\bam\b/i, "AM")
    .replace(/\bpm\b/i, "PM");
}

export function initCountdown(root: HTMLElement | null = $("#event-countdown")): void {
  if (!root || root.dataset.initialized === "true") return;
  root.dataset.initialized = "true";

  const daysEl = $<HTMLElement>("[data-countdown='days']", root);
  const hoursEl = $<HTMLElement>("[data-countdown='hours']", root);
  const minutesEl = $<HTMLElement>("[data-countdown='minutes']", root);
  const secondsEl = $<HTMLElement>("[data-countdown='seconds']", root);
  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  const target = getCountdownTarget();

  const dateEl = $("#countdown-target-date", root);
  if (dateEl) dateEl.textContent = formatTargetDate(target);

  // Keep the hero "Event Date" chip in sync with the same config target,
  // so changing EVENT_COUNTDOWN in content.ts updates every date on the
  // page from one place.
  const chipEl = $("#event-date-chip");
  if (chipEl) chipEl.textContent = formatShortDate(target);

  const update = (): void => {
    const diffMs = Math.max(0, target.getTime() - Date.now());
    const totalSeconds = Math.floor(diffMs / 1000);

    const days = Math.floor(totalSeconds / 86_400);
    const hours = Math.floor((totalSeconds % 86_400) / 3_600);
    const minutes = Math.floor((totalSeconds % 3_600) / 60);
    const seconds = totalSeconds % 60;

    daysEl.textContent = String(days).padStart(2, "0");
    hoursEl.textContent = pad2(hours);
    minutesEl.textContent = pad2(minutes);
    secondsEl.textContent = pad2(seconds);
  };

  update();
  window.setInterval(update, 1000);
}
