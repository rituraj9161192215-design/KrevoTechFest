# KREVO TechFest 2026 — TypeScript version

A modular **TypeScript + Vite + Tailwind CSS v3 + Three.js** replication of the
original single-file `index.html`. The rotating 3D background, intro, marquee
and card effects match the original site; the running-over-text animations
(breathing cards, extreme tilt, flying logos) were calmed down — see below.

## Run it

```bash
npm install
npm run dev      # dev server on http://localhost:5173
npm run build    # type-check (tsc --noEmit) + production build to dist/
npm run preview  # preview the production build
```

## Project map

| File | What it is |
|---|---|
| `index.html` | Static shell: intro overlay, header, hero, section headings, footer. Repeated cards are empty containers filled by TS. |
| `src/main.ts` | Entry point — renders content, then wires up every behaviour in order. |
| `src/types.ts` | Interfaces for all content (`NavLink`, `Guest`, `MarketplaceCard`, …). |
| `src/data/content.ts` | **The only file you need to edit for text/links/images.** All copy, links, image URLs, socials, sponsor channels as typed arrays (`as const` for links/images). |
| `src/lib/render.ts` | Builds the marketplace / guest / venue / social / sponsor cards from that data (with HTML escaping). |
| `src/lib/intro.ts` | `IntroController` class — progress bar, skip, replay, scroll-lock, reduced-motion shortcut. |
| `src/lib/audio.ts` | `SoundFX` class — lazy Web Audio tones + the SFX toggle button. |
| `src/lib/scene3d.ts` | `initBackgroundScene()` — the fixed fullscreen rotating Three.js background (faithful port of the original `init3DWorld()`), with full dispose. |
| `src/lib/countdown.ts` | Event countdown timer (26 Nov 9 AM IST, rolls to next year if passed). |
| `src/lib/interactions.ts` | Scroll progress, reveal-on-scroll, lite tilt, mouse glow, mobile drawer. |
| `src/lib/dom.ts` | Typed `$` / `$$` helpers, `clamp`, `lerp`, `prefersReducedMotion()`, `esc()`. |
| `src/style.css` | Tailwind directives + the small amount of custom CSS that remains. |
| `public/krevo-logo.png` | KREVO symbol (from the uploaded logo: cropped, black knocked out to transparency). Used in intro/header/footer + favicon. |
| `tailwind.config.ts` | Typed Tailwind config (was an inline script in the original). |

> Note on Tailwind + TS data: class names in `content.ts`/`render.ts` are
> written out in full (e.g. `"bg-sky-100 text-sky-800"`), never concatenated
> like `` `bg-${color}-100` `` — Tailwind scans source files as text and
> would purge dynamically-built class names.

## Animation fixes (the "clutter" problem)

The original page animated *everything, all the time, everywhere*. Each item
below is what changed and where:

1. **Guest cards no longer "breathe".**
   Was: infinite 6s animation translating/scaling the whole card — the names
   and bios visibly bobbed forever. Now: cards are still; only a soft shadow
   on hover and a 1.03× zoom on the *photo* (never the text). (`render.ts`)

2. **Rotating 3D background restored to match the original site.**
   The fixed fullscreen WebGL canvas is back behind the whole page
   (`#webgl-canvas-container`, z-index 1) with the original scene: fog,
   outer/inner wireframe icosahedrons, two rings, 1,800 particles, floor
   grid, 18 floating shapes, perpetual rotation, mouse parallax — and the
   same scroll-driven camera flight (dolly forward + rise + roll as you
   scroll), so the animation is visible moving behind the cards all the
   way down the page. To keep card text readable *and* keep the animation
   visible, section backgrounds are translucent (`bg-slate-100/70`,
   `bg-white/80`, large panels `bg-white/90`) while the cards themselves
   stay solid white — the same balance as the original. Invisible
   improvements only: it pauses while the tab is hidden, renders one still
   frame for `prefers-reduced-motion`, and fully disposes on teardown.
   (`scene3d.ts`)

3. **Card tilt is capped and opt-in.**
   Was: every card tilted 5° with `translateZ(6px)` perspective warping,
   including long paragraphs. Now: max **2°**, no translateZ, only on
   elements marked `data-tilt="lite"`, only with a fine pointer (mouse),
   rAF-throttled, and never on guest/text-heavy cards. (`interactions.ts`)

4. **Reveal animation is gentler.**
   Was: `translateY(24px) scale(0.985)` with permanent `will-change`.
   Now: 10px fade-up once, no scale, `will-change` removed, stagger capped
   at 120ms. (`style.css`, `initReveal`)

5. **Intro no longer flies logos across the screen.**
   Was: two logo boxes detached and flew over the header while the overlay
   scaled up. Now: the overlay just fades/slides away once (1.3s progress,
   skippable via button or `Esc`), body scroll is locked meanwhile, and
   replay can't stack duplicate timers/listeners. Skipped instantly under
   `prefers-reduced-motion`. (`intro.ts`)

6. **Marquee slowed down** (24s → 45s loop) so it stops competing with the
   copy around it. (`style.css`)

7. **Infinite pulse/ping decorations removed** (intro blob, badge pings) —
   replaced with static dots. One calm animation per moment, max.

8. **`prefers-reduced-motion` is respected globally**: reveal/tilt/glow/
   marquee/intro/3D all check it (the 3D scene renders one still frame), plus a CSS media query that neutralises
   transitions/animations. If JS fails to load, content is still visible
   (hidden-until-reveal styles only apply behind a `.js` class).

9. **Scroll progress bar decoupled from Three.js** (it silently died if the
   CDN script failed) and now uses `transform: scaleX()` instead of width,
   so it never triggers layout. (`initScrollProgress`)

10. **Audio actually works now**: the `AudioContext` is created lazily on
    first interaction instead of during page load, where browsers suspend it.
    (`audio.ts`)

## Other structural changes

- Inline `onclick="toggleMobileDrawer()"` / `onclick="replayIntro()"` are
  gone — module scripts can't be reached from inline handlers, so everything
  uses `addEventListener`, with `aria-expanded` on the menu button.
- CDN scripts (`cdn.tailwindcss.com`, `three.min.js` r128) replaced by npm
  packages (`tailwindcss` 3.4, `three` 0.169 with `@types/three`).
- The CSP/frame-busting `<meta>`/script tags from the original were dropped
  (they were page-meta theatre — real CSP is a server header). Add proper
  response headers in production if you need them.
- Fixed two latent class bugs from the original: `sm:h-13` and `xs:inline`
  are not real Tailwind utilities (now `sm:h-[52px]` / `min-[420px]:inline`),
  and `bg-white/98` → `bg-white/[0.98]`.
- Semi-transparent section backgrounds (`bg-slate-100/70`) that let the 3D
  show through behind text are now solid.

## Want it in React instead?

The split is already React-shaped: `content.ts` (data) → `render.ts`
(markup) maps 1:1 to components receiving the same typed props. Shout and
it can be converted card-by-card.
