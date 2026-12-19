import {
  GUESTS,
  MARKETPLACE_CARDS,
  MARQUEE_ITEMS,
  MOBILE_NAV_LINKS,
  NAV_LINKS,
  SOCIALS,
  SPONSOR_CHANNELS,
  VENUE_FEATURES,
} from "../data/content";
import type { Guest, MarketplaceCard, SocialChannel, SponsorChannel } from "../types";
import { $, esc } from "./dom";

/**
 * Markup builders. Each repeated block from the original hand-written HTML
 * is now generated from the typed arrays in src/data/content.ts.
 *
 * Animation-related classes were intentionally cleaned up here:
 *  - guest cards lost the infinite `guest-breathing-card` bob/scale that
 *    moved their text around forever (hover shadow + photo zoom only);
 *  - tilt/glow are opt-in (`data-tilt="lite"` + `.glow-card`) and capped
 *    in interactions.ts, instead of being on literally every card.
 */

function setHTML(selector: string, html: string): void {
  const el = $(selector);
  if (el) el.innerHTML = html;
}

/* ------------------------------- Navigation ------------------------------ */

export function renderNav(): void {
  setHTML(
    "#desktop-nav",
    NAV_LINKS.map(
      (link) =>
        `<a class="nav-link font-display text-sm font-bold text-slate-700 hover:text-sky-600 transition-colors py-1" href="${esc(link.href)}">${esc(link.label)}</a>`,
    ).join(""),
  );

  setHTML(
    "#mobile-nav-links",
    MOBILE_NAV_LINKS.map(
      (link) =>
        `<a class="py-2 hover:text-sky-600" href="${esc(link.href)}">${esc(link.label)}</a>`,
    ).join(""),
  );
}

/* --------------------------------- Marquee -------------------------------- */

export function renderMarquee(): void {
  const items = MARQUEE_ITEMS.map(
    (text) => `<span class="shrink-0">${esc(text)}</span>`,
  ).join("");
  // Duplicated once for the seamless -50% loop (track is aria-hidden).
  setHTML("#marquee-track", `${items}${items}`);
}

/* ------------------------------ Marketplace ------------------------------- */

function marketplaceCard(card: MarketplaceCard): string {
  const surface = card.surfaceClass ?? "bg-white border-slate-200 shadow-sm";
  const base = `reveal-elem tilt-lite glow-card group p-6 sm:p-8 rounded-2xl border ${surface} ${card.hoverBorderClass} flex flex-col justify-between`;

  if (card.wide && card.sideNote) {
    return `
      <div class="${base} lg:col-span-2 md:flex-row gap-6 md:items-center" data-tilt="lite">
        <div class="max-w-xl">
          <div class="w-12 h-12 rounded-xl ${card.badgeClass} flex items-center justify-center font-display font-bold text-lg mb-6 shadow-sm">${esc(card.number)}</div>
          <h3 class="font-display text-xl font-bold text-slate-950 mb-2">${esc(card.title)}</h3>
          <p class="font-body text-sm text-slate-600 leading-relaxed">${esc(card.description)}</p>
        </div>
        <div class="w-full md:w-64 p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col gap-2 shrink-0">
          <div class="flex items-center gap-2 text-slate-950 font-display text-xs font-bold">
            <span class="material-symbols-outlined text-indigo-600 text-base">${esc(card.sideNote.icon)}</span>
            <span>${esc(card.sideNote.title)}</span>
          </div>
          <span class="font-body text-xs text-slate-600">${esc(card.sideNote.text)}</span>
        </div>
      </div>`;
  }

  return `
    <div class="${base}" data-tilt="lite">
      <div>
        <div class="w-12 h-12 rounded-xl ${card.badgeClass} flex items-center justify-center font-display font-bold text-lg mb-6 shadow-sm">${esc(card.number)}</div>
        <h3 class="font-display text-xl font-bold text-slate-950 mb-2">${esc(card.title)}</h3>
        <p class="font-body text-sm text-slate-600 leading-relaxed">${esc(card.description)}</p>
      </div>
      <div class="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between ${card.footerClass} font-mono text-xs font-bold">
        <span>${esc(card.footerLabel)}</span>
        <span class="material-symbols-outlined text-sm">${esc(card.icon)}</span>
      </div>
    </div>`;
}

export function renderMarketplace(): void {
  setHTML("#marketplace-grid", MARKETPLACE_CARDS.map(marketplaceCard).join(""));
}

/* --------------------------------- Guests --------------------------------- */

function guestCard(guest: Guest): string {
  const fitClass = guest.imageFit === "cover" ? "object-cover" : "object-contain";
  return `
    <article class="reveal-elem glow-card flex flex-col rounded-2xl bg-white border-2 ${guest.borderClass} shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
      <div class="relative w-full h-80 sm:h-96 md:h-[410px] ${guest.imageThemeClass} flex items-center justify-center overflow-hidden p-2">
        <img alt="${esc(guest.imageAlt)}" class="w-full h-full ${fitClass} object-top transition-transform duration-500 group-hover:scale-[1.03] rounded-xl" src="${esc(guest.image)}" loading="lazy" decoding="async" />
        <div class="absolute top-4 left-4">
          <span class="px-3 py-1 rounded-lg ${guest.badgeClass} text-white font-mono text-xs uppercase font-extrabold tracking-wider shadow-md">${esc(guest.badge)}</span>
        </div>
      </div>
      <div class="p-5 sm:p-6 flex-1 flex flex-col justify-between border-t border-slate-100 bg-white">
        <div>
          <h3 class="font-display text-xl sm:text-2xl font-bold text-slate-950">${esc(guest.name)}</h3>
          <p class="font-mono text-xs ${guest.roleClass} font-bold mt-1">${esc(guest.role)}</p>
          <p class="font-body text-xs text-slate-600 mt-3 leading-relaxed">${esc(guest.bio)}</p>
        </div>
      </div>
    </article>`;
}

export function renderGuests(): void {
  setHTML("#guests-grid", GUESTS.map(guestCard).join(""));
}

/* ------------------------------ Venue features ---------------------------- */

export function renderVenueFeatures(): void {
  setHTML(
    "#venue-features",
    VENUE_FEATURES.map(
      (feature) => `
        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
          <span class="material-symbols-outlined ${feature.iconClass} text-2xl shrink-0">${esc(feature.icon)}</span>
          <div>
            <h5 class="font-display text-xs font-bold text-slate-900">${esc(feature.title)}</h5>
            <p class="font-body text-[11px] text-slate-600 mt-0.5">${esc(feature.text)}</p>
          </div>
        </div>`,
    ).join(""),
  );
}

/* -------------------------------- Socials --------------------------------- */

function socialCard(social: SocialChannel): string {
  return `
    <a href="${esc(social.href)}" target="_blank" rel="noopener noreferrer"
       class="reveal-elem tilt-lite glow-card group p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
       data-tilt="lite" aria-label="Visit KREVO on ${esc(social.platform)}">
      <div>
        <div class="w-14 h-14 rounded-2xl bg-gradient-to-tr ${social.gradientClass} text-white flex items-center justify-center shadow-md mb-6">
          <svg class="w-7 h-7 fill-current" viewBox="0 0 24 24" aria-hidden="true"><path d="${esc(social.iconPath)}"/></svg>
        </div>
        <h3 class="font-display text-lg font-bold text-slate-950">${esc(social.platform)}</h3>
        <p class="font-mono text-xs ${social.accentClass} font-bold mt-1">${esc(social.handle)}</p>
        <p class="font-body text-xs text-slate-600 mt-2">${esc(social.blurb)}</p>
      </div>
      <div class="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between ${social.accentClass} font-display text-xs font-bold">
        <span>${esc(social.ctaLabel)}</span>
        <span class="material-symbols-outlined text-sm">open_in_new</span>
      </div>
    </a>`;
}

export function renderSocials(): void {
  setHTML("#social-grid", SOCIALS.map(socialCard).join(""));
}

/* ----------------------------- Sponsor channels --------------------------- */

function sponsorCard(channel: SponsorChannel): string {
  const externalAttrs = channel.external
    ? ` target="_blank" rel="noopener noreferrer"`
    : "";
  return `
    <a href="${esc(channel.href)}"${externalAttrs}
       class="reveal-elem tilt-lite glow-card p-6 rounded-2xl border-2 ${channel.surfaceClass} shadow-sm hover:shadow-md transition-shadow flex flex-col items-center text-center group"
       data-tilt="lite" aria-label="${esc(channel.title)} — ${esc(channel.subtitle)}">
      <div class="w-14 h-14 rounded-2xl ${channel.iconBoxClass} text-white flex items-center justify-center shadow-md mb-4">
        <span class="material-symbols-outlined text-3xl">${esc(channel.icon)}</span>
      </div>
      <span class="font-display text-lg font-bold text-slate-950">${esc(channel.title)}</span>
      <span class="font-mono text-xs text-slate-700 font-bold mt-1 break-all">${esc(channel.subtitle)}</span>
      <div class="mt-4 px-4 py-2 rounded-xl ${channel.ctaClass} text-white font-mono text-xs font-bold flex items-center gap-1 shadow-sm">
        <span>${esc(channel.ctaLabel)}</span>
        <span class="material-symbols-outlined text-sm">${esc(channel.ctaIcon)}</span>
      </div>
    </a>`;
}

export function renderSponsorChannels(): void {
  setHTML("#sponsor-channels", SPONSOR_CHANNELS.map(sponsorCard).join(""));
}

/* --------------------------------- Entrypoint ------------------------------ */

export function renderAll(): void {
  renderNav();
  renderMarquee();
  renderMarketplace();
  renderGuests();
  renderVenueFeatures();
  renderSocials();
  renderSponsorChannels();
}
