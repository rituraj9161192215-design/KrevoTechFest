import { $, prefersReducedMotion } from "./dom";
import type { SoundFX } from "./audio";

/**
 * Cinematic intro overlay — calm version of the original fly-in.
 *
 * What changed vs. the original :
 *  - No logos flying across the screen over the header/text any more. The
 *    overlay simply fades/slides away once; the header logos were always
 *    underneath, so nothing needs to travel.
 *  - Shorter & driven by requestAnimationFrame timestamps instead of a
 *    25ms interval counter.
 *  - Respects prefers-reduced-motion: skipped instantly, no scroll lock.
 *  - Body scroll is locked while it is showing (so the page behind doesn't
 *    jump around), and the lock is always released on finish/skip.
 *  - Listeners/bookkeeping live in one class, so "Replay" cannot stack
 *    duplicate intervals/listeners the way the original function did.
 */

const INTRO_DURATION_MS = 1300;
const STATUS_STEPS: ReadonlyArray<{ at: number; label: string }> = [
  { at: 0, label: "WELCOMING YOU IN..." },
  { at: 45, label: "SETTING UP THE SHOWCASE..." },
  { at: 80, label: "ALMOST THERE..." },
];

export class IntroController {
  private readonly root: HTMLElement | null = $("#cinematic-intro");
  private readonly fill: HTMLElement | null = $("#intro-progress-fill");
  private readonly percent: HTMLElement | null = $("#intro-progress-percent");
  private readonly status: HTMLElement | null = $("#intro-progress-status");
  private readonly skipButton: HTMLButtonElement | null =
    $("#skip-intro-btn") as HTMLButtonElement | null;

  private rafId: number | null = null;
  private startTime = 0;
  private running = false;
  private finished = false;

  constructor(private readonly sfx: SoundFX) {
    this.skipButton?.addEventListener("click", () => this.finish());
    document.addEventListener("keydown", this.onKeyDown);
  }

  /** Elements are looked up lazily so render order in main.ts stays simple. */
  start(): void {
    if (!this.root || this.finished) return;
    if (prefersReducedMotion()) {
      this.finish(true);
      return;
    }
    this.running = true;
    document.body.style.overflow = "hidden";
    this.startTime = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  /** Re-show the intro (used by the "Replay Intro" HUD button). */
  replay(): void {
    if (!this.root || this.running) return;
    this.finished = false;
    // finish() sets inline `display: none` after the fade — without
    // clearing it here, the replayed intro stays invisible (only the
    // launch chord was audible). Restore the flex layout from CSS.
    this.root.style.display = "";
    this.root.classList.remove("intro-departed");
    this.root.setAttribute("aria-hidden", "false");
    if (this.fill) this.fill.style.width = "0%";
    if (this.percent) this.percent.textContent = "0%";
    this.start();
  }

  private tick = (now: number): void => {
    if (!this.running) return;
    const elapsed = now - this.startTime;
    const pct = Math.min(100, Math.round((elapsed / INTRO_DURATION_MS) * 100));

    if (this.fill) this.fill.style.width = `${pct}%`;
    if (this.percent) this.percent.textContent = `${pct}%`;
    if (this.status) {
      const step = [...STATUS_STEPS].reverse().find((s) => pct >= s.at);
      if (step) this.status.textContent = step.label;
    }

    if (pct >= 100) {
      this.finish();
      return;
    }
    this.rafId = requestAnimationFrame(this.tick);
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (this.running && event.key === "Escape") this.finish();
  };

  private finish(instant = false): void {
    if (this.finished) return;
    this.finished = true;
    this.running = false;

    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.rafId = null;

    document.body.style.overflow = "";
    if (!instant) this.sfx.playLaunchChord();

    if (this.root) {
      this.root.setAttribute("aria-hidden", "true");
      if (instant) {
        this.root.style.display = "none";
      } else {
        this.root.classList.add("intro-departed");
        // Remove from tab order / layout after the fade completes — but
        // only if the intro hasn't been replayed in the meantime (a replay
        // within this window would otherwise get hidden mid-animation).
        window.setTimeout(() => {
          if (this.finished && this.root!.classList.contains("intro-departed")) {
            this.root!.style.display = "none";
          }
        }, 550);
      }
    }
  }
}
