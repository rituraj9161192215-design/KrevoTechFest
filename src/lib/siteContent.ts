import { EVENT_COUNTDOWN, LINKS } from "../data/content";
import type { CountdownConfig } from "../types";
import { $$ } from "./dom";

/**
 * Admin-editable content overrides.
 *
 * The admin portal (/admin.html) saves edits to localStorage under
 * SITE_STORAGE_KEY. On every load of the main site, applySiteOverrides()
 * merges those values over the defaults (src/data/content.ts + the static
 * defaults in index.html) and writes them into every annotated element:
 *
 *   [data-edit="eventLabel"]        hero chip label ("Event Date" / "Registration Date"…)
 *   [data-edit="venueName"]         venue name everywhere it appears
 *   [data-edit="eventDateText"]     venue-section date text ("TBA"…)
 *   [data-edit-href="venueMapUrl"]        Google Maps link (venue card)
 *   [data-edit-href="registrationUrl"]    Unstop registration links (header/hero/footer…)
 *   [data-edit-href="whatsappCommunityUrl"] WhatsApp community links
 *
 * The countdown date/time is handled separately via
 * getEffectiveCountdownConfig() (used by src/lib/countdown.ts).
 *
 * IMPORTANT (honest limitation): this is a purely static site — there is
 * no backend, so overrides live in the browser's localStorage. They
 * reflect instantly on the main page *in the same browser*, but they do
 * not publish to other visitors. Real multi-user publishing would need a
 * small backend/database storing these same values server-side; the
 * field shapes here are already shaped for that.
 */

export interface SiteOverrides {
  eventLabel?: string;
  eventDateText?: string;
  venueName?: string;
  venueMapUrl?: string;
  registrationUrl?: string;
  whatsappCommunityUrl?: string;
  countdownMonth?: number;
  countdownDay?: number;
  countdownHour?: number;
  countdownMinute?: number;
}

export const SITE_STORAGE_KEY = "krevo-site-overrides-v1";

/** Defaults mirror the current static content in index.html / content.ts. */
export interface SiteValues {
  eventLabel: string;
  eventDateText: string;
  venueName: string;
  venueMapUrl: string;
  registrationUrl: string;
  whatsappCommunityUrl: string;
}

export const DEFAULT_SITE_VALUES: SiteValues = {
  eventLabel: "Event Date",
  eventDateText: "TBA",
  venueName: "IET Gorakhpur, DDU University",
  venueMapUrl: "https://maps.app.goo.gl/xmJnN1ejArnAZsBS8",
  registrationUrl: LINKS.unstop,
  whatsappCommunityUrl: LINKS.whatsappCommunity,
};

export type SiteTextKey = "eventLabel" | "eventDateText" | "venueName";
export type SiteHrefKey = "venueMapUrl" | "registrationUrl" | "whatsappCommunityUrl";

/* ------------------------------ validation ------------------------------ */

function cleanString(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed.slice(0, maxLength) : undefined;
}

function cleanHttpsUrl(value: unknown): string | undefined {
  const url = cleanString(value, 600);
  return url && /^https:\/\/\S+$/.test(url) ? url : undefined;
}

function cleanIntInRange(value: unknown, min: number, max: number): number | undefined {
  const num = typeof value === "number" ? value : Number(value);
  return Number.isInteger(num) && num >= min && num <= max ? num : undefined;
}

/** Validate/normalize arbitrary parsed JSON into safe overrides. */
export function sanitizeOverrides(raw: unknown): SiteOverrides {
  if (!raw || typeof raw !== "object") return {};
  const o = raw as Record<string, unknown>;
  const out: SiteOverrides = {};

  const eventLabel = cleanString(o.eventLabel, 60);
  if (eventLabel) out.eventLabel = eventLabel;
  const eventDateText = cleanString(o.eventDateText, 80);
  if (eventDateText) out.eventDateText = eventDateText;
  const venueName = cleanString(o.venueName, 120);
  if (venueName) out.venueName = venueName;

  const venueMapUrl = cleanHttpsUrl(o.venueMapUrl);
  if (venueMapUrl) out.venueMapUrl = venueMapUrl;
  const registrationUrl = cleanHttpsUrl(o.registrationUrl);
  if (registrationUrl) out.registrationUrl = registrationUrl;
  const whatsappCommunityUrl = cleanHttpsUrl(o.whatsappCommunityUrl);
  if (whatsappCommunityUrl) out.whatsappCommunityUrl = whatsappCommunityUrl;

  const month = cleanIntInRange(o.countdownMonth, 1, 12);
  if (month) out.countdownMonth = month;
  const day = cleanIntInRange(o.countdownDay, 1, 31);
  if (day) out.countdownDay = day;
  const hour = cleanIntInRange(o.countdownHour, 0, 23);
  if (hour !== undefined) out.countdownHour = hour;
  const minute = cleanIntInRange(o.countdownMinute, 0, 59);
  if (minute !== undefined) out.countdownMinute = minute;

  return out;
}

/* ------------------------------- storage -------------------------------- */

export function loadOverrides(): SiteOverrides {
  try {
    const raw = window.localStorage.getItem(SITE_STORAGE_KEY);
    if (!raw) return {};
    return sanitizeOverrides(JSON.parse(raw) as unknown);
  } catch {
    return {};
  }
}

export function saveOverrides(overrides: SiteOverrides): boolean {
  try {
    window.localStorage.setItem(
      SITE_STORAGE_KEY,
      JSON.stringify(sanitizeOverrides(overrides)),
    );
    return true;
  } catch {
    return false;
  }
}

export function clearOverrides(): boolean {
  try {
    window.localStorage.removeItem(SITE_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

/* ------------------------------ effective ------------------------------- */

export function getEffectiveSiteValues(): SiteValues {
  const o = loadOverrides();
  return {
    eventLabel: o.eventLabel ?? DEFAULT_SITE_VALUES.eventLabel,
    eventDateText: o.eventDateText ?? DEFAULT_SITE_VALUES.eventDateText,
    venueName: o.venueName ?? DEFAULT_SITE_VALUES.venueName,
    venueMapUrl: o.venueMapUrl ?? DEFAULT_SITE_VALUES.venueMapUrl,
    registrationUrl: o.registrationUrl ?? DEFAULT_SITE_VALUES.registrationUrl,
    whatsappCommunityUrl: o.whatsappCommunityUrl ?? DEFAULT_SITE_VALUES.whatsappCommunityUrl,
  };
}

export function getEffectiveCountdownConfig(): CountdownConfig {
  const o = loadOverrides();
  return {
    ...EVENT_COUNTDOWN,
    month: o.countdownMonth ?? EVENT_COUNTDOWN.month,
    day: o.countdownDay ?? EVENT_COUNTDOWN.day,
    hour: o.countdownHour ?? EVENT_COUNTDOWN.hour,
    minute: o.countdownMinute ?? EVENT_COUNTDOWN.minute,
  };
}

/* --------------------------- apply to the page --------------------------- */

/**
 * Write effective values into every annotated element. Call after
 * renderAll() (rendered sections have their own data; static sections
 * are annotated with data-edit / data-edit-href in index.html).
 */
export function applySiteOverrides(): void {
  const values = getEffectiveSiteValues();
  const textValues: Record<SiteTextKey, string> = {
    eventLabel: values.eventLabel,
    eventDateText: values.eventDateText,
    venueName: values.venueName,
  };
  const hrefValues: Record<SiteHrefKey, string> = {
    venueMapUrl: values.venueMapUrl,
    registrationUrl: values.registrationUrl,
    whatsappCommunityUrl: values.whatsappCommunityUrl,
  };

  $$<HTMLElement>("[data-edit]").forEach((el) => {
    const key = el.dataset.edit as SiteTextKey | undefined;
    if (key && key in textValues) el.textContent = textValues[key];
  });

  $$<HTMLAnchorElement>("[data-edit-href]").forEach((el) => {
    const key = el.dataset.editHref as SiteHrefKey | undefined;
    if (key && key in hrefValues) el.href = hrefValues[key];
  });

}
