import { $$, $, clamp, hasFinePointer, prefersReducedMotion } from "./dom";

/**
 * ---------------------------------------------------------------------------
 * Interaction polish — deliberately calmed down.
 *
 * Original behaviour                     →  This version
 * --------------------------------------     ----------------------------------
 * Every card: 5deg tilt + translateZ(6px) →  Optional `data-tilt="lite"` only,
 *   (warped the text inside the cards)       max 2deg, fine-pointer devices
 *                                            only, never on text-heavy cards
 * Glow following the mouse on all cards   →  Same idea, but rAF-throttled and
 *                                            disabled for touch / reduced motion
 * Reveal: translateY(24px) +scale(.985)   →  translateY(10px) fade only, once,
 *   with permanent will-change               will-change removed after reveal
 * Scroll progress tied to the 3D engine   →  Standalone rAF-throttled handler
 *   (broke entirely if Three.js failed)      using transform: scaleX (no layout)
 * Inline onclick="toggleMobileDrawer()"   →  addEventListener + aria-expanded
 * ---------------------------------------------------------------------------
 */

/** Scroll progress bar (top of page), updated via transform scaleX. */
export function initScrollProgress(bar: HTMLElement | null): void {
  if (!bar) return;
  let scheduled = false;

  const update = (): void => {
    scheduled = false;
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const progress = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    bar.style.transform = `scaleX(${progress})`;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();
}

/** One-time fade/slide-in when elements scroll into view. */
export function initReveal(): void {
  const elements = $$<HTMLElement>(".reveal-elem");
  if (elements.length === 0) return;

  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-revealed"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, idx) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        // Tiny capped stagger (0 / 60 / 120ms) so grids settle in softly
        // instead of all moving at once — and never more than that.
        el.style.transitionDelay = `${(idx % 3) * 60}ms`;
        el.classList.add("is-revealed");
        observer.unobserve(el);
        window.setTimeout(() => {
          el.style.transitionDelay = "";
        }, 700);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -30px 0px" },
  );

  elements.forEach((el) => observer.observe(el));
}

/**
 * Very subtle card tilt — opt-in per element with `data-tilt="lite"`.
 * Intentionally NOT applied to guest cards or other long-text cards:
 * tilting those made the paragraphs hard to read.
 */
export function initTiltLite(): void {
  if (!hasFinePointer() || prefersReducedMotion()) return;

  $$<HTMLElement>("[data-tilt='lite']").forEach((card) => {
    let frame = 0;
    let queued: { x: number; y: number } | null = null;

    const apply = (): void => {
      frame = 0;
      if (!queued) return;
      const { x, y } = queued;
      const rect = card.getBoundingClientRect();
      const rotateX = ((y - rect.height / 2) / rect.height) * -2;
      const rotateY = ((x - rect.width / 2) / rect.width) * 2;
      card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    };

    card.addEventListener("mousemove", (event: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      queued = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      if (!frame) frame = requestAnimationFrame(apply);
    });

    card.addEventListener("mouseleave", () => {
      queued = null;
      card.style.transform = "";
    });
  });
}

/** Soft mouse-spotlight on `.glow-card`s (CSS reads --mouse-x/--mouse-y). */
export function initGlowLite(): void {
  if (!hasFinePointer() || prefersReducedMotion()) return;

  $$<HTMLElement>(".glow-card").forEach((card) => {
    let frame = 0;
    let queued: { x: number; y: number } | null = null;

    const apply = (): void => {
      frame = 0;
      if (!queued) return;
      card.style.setProperty("--mouse-x", `${queued.x}px`);
      card.style.setProperty("--mouse-y", `${queued.y}px`);
    };

    card.addEventListener("mousemove", (event: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      queued = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      if (!frame) frame = requestAnimationFrame(apply);
    });
  });
}

/** Mobile drawer with proper aria-expanded state (replaces inline onclick). */
export function initMobileDrawer(): void {
  const button = $<HTMLButtonElement>("#menu-btn");
  const drawer = $<HTMLElement>("#mobile-drawer");
  const icon = $<HTMLElement>("#menu-icon");
  if (!button || !drawer) return;

  const setOpen = (open: boolean): void => {
    drawer.classList.toggle("hidden", !open);
    button.setAttribute("aria-expanded", String(open));
    if (icon) icon.textContent = open ? "close" : "menu";
  };

  const isOpen = (): boolean => !drawer.classList.contains("hidden");

  button.addEventListener("click", () => setOpen(!isOpen()));

  // Close after navigating, and when the viewport grows to desktop size.
  drawer.addEventListener("click", (event: Event) => {
    if ((event.target as HTMLElement).closest("a")) setOpen(false);
  });
  window
    .matchMedia("(min-width: 1280px)")
    .addEventListener("change", (mq) => {
      if (mq.matches) setOpen(false);
    });
}
