import { $ } from "./dom";

/**
 * Tiny synthetic sound-effects engine (Web Audio API) — typed version of the
 * original `playTone` / `playLaunchChord` loose functions.
 *
 * The AudioContext is created lazily on the first user interaction, because
 * browsers block/suspend audio that starts without a gesture (the original
 * code created it during page load, so the intro chord usually never played).
 */
export class SoundFX {
  private ctx: AudioContext | null = null;
  enabled = true;

  constructor(
    private readonly toggleButton: HTMLElement | null = $("#audio-toggle-btn"),
    private readonly iconEl: HTMLElement | null = $("#audio-icon"),
    private readonly labelEl: HTMLElement | null = $("#audio-label"),
  ) {
    this.toggleButton?.addEventListener("click", () => this.toggle());
  }

  toggle(): void {
    this.enabled = !this.enabled;
    if (this.iconEl) this.iconEl.textContent = this.enabled ? "volume_up" : "volume_off";
    if (this.labelEl) this.labelEl.textContent = this.enabled ? "SFX ON" : "SFX OFF";
    this.toggleButton?.setAttribute("aria-pressed", String(this.enabled));
    if (this.enabled) this.playTone(880, "sine", 0.15, 0.05);
  }

  private ensureContext(): AudioContext | null {
    if (!this.ctx) {
      const Ctor: typeof AudioContext | undefined =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
    }
    return this.ctx;
  }

  playTone(
    freq: number,
    type: OscillatorType,
    duration: number,
    gainValue = 0.05,
  ): void {
    if (!this.enabled) return;
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (ctx.state === "suspended") void ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(gainValue, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Audio is decorative — never let it break the page.
    }
  }

  playLaunchChord(): void {
    this.playTone(523.25, "sine", 0.5, 0.04);
    window.setTimeout(() => this.playTone(659.25, "sine", 0.6, 0.05), 100);
    window.setTimeout(() => this.playTone(783.99, "sine", 0.8, 0.06), 200);
  }
}
