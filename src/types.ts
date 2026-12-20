/**
 * Shared types for the KREVO TechFest site.
 * All page content is described by these interfaces and stored as typed
 * data in `src/data/content.ts`, then rendered by `src/lib/render.ts`.
 */

export interface NavLink {
  label: string;
  href: string;
}

export interface MarketplaceSideNote {
  icon: string;
  title: string;
  text: string;
}

export interface MarketplaceCard {
  id: string;
  number: string;
  title: string;
  description: string;
  footerLabel: string;
  icon: string;
  /** Full Tailwind class strings (written out in full so Tailwind can detect them). */
  badgeClass: string;
  hoverBorderClass: string;
  footerClass: string;
  surfaceClass?: string;
  /** Card 04 spans two columns and shows a side note panel. */
  wide?: boolean;
  sideNote?: MarketplaceSideNote;
}

export interface Guest {
  name: string;
  role: string;
  bio: string;
  image: string;
  imageAlt: string;
  badge: string;
  badgeClass: string;
  borderClass: string;
  roleClass: string;
  imageFit: "cover" | "contain";
  /** Background behind the photo (dark card for the contained portrait). */
  imageThemeClass: string;
}

export interface VenueFeature {
  icon: string;
  iconClass: string;
  title: string;
  text: string;
}

export interface SocialChannel {
  platform: string;
  handle: string;
  blurb: string;
  href: string;
  ctaLabel: string;
  gradientClass: string;
  /** SVG path `d` attribute, rendered as a filled 24x24 icon. */
  iconPath: string;
  accentClass: string;
}

export interface SponsorChannel {
  title: string;
  subtitle: string;
  href: string;
  external: boolean;
  surfaceClass: string;
  iconBoxClass: string;
  icon: string;
  ctaLabel: string;
  ctaClass: string;
  ctaIcon: string;
}

export interface CountdownConfig {
  /** 1-12 */
  month: number;
  /** Day of month */
  day: number;
  /** Hour in 24h time, in the event timezone */
  hour: number;
  minute: number;
  /** IANA timezone name, e.g. "Asia/Kolkata" */
  timeZone: string;
  /** UTC offset for building the target instant, e.g. "+05:30" for IST */
  utcOffset: string;
}
