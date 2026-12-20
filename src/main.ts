import "./style.css";
import { renderAll } from "./lib/render";
import { SoundFX } from "./lib/audio";
import { IntroController } from "./lib/intro";
import {
  initGlowLite,
  initMobileDrawer,
  initReveal,
  initScrollProgress,
  initTiltLite,
} from "./lib/interactions";
import { initBackgroundScene } from "./lib/scene3d";
import { $ } from "./lib/dom";
import { initCountdown } from "./lib/countdown";

/**
 * Entry point — replaces the original single <script> blob at the bottom
 * of index.html. Everything is wired up here, in dependency order:
 * render content first, then observe/animate it.
 */

// FOUC gate (see critical CSS in index.html): by the time this module body
// executes, all imports above have been evaluated — including style.css in
// dev (Vite injects it during import evaluation) — so the full stylesheet
// is in place. Reveal the page now.
document.documentElement.classList.add("app-ready");

console.log(
  "%cKREVO TechFest 2026%c\nThis console is intended for authorized developers — please don't paste untrusted code here.",
  "color: #0284c7; font-weight: bold;",
  "color: inherit;",
);

// 1. Build repeated sections (marketplace, guests, socials…) from typed data.
renderAll();

// 2. Sound effects (toggle button is handled inside the class).
const sfx = new SoundFX();

// 3. Header / page chrome.
initMobileDrawer();
initScrollProgress($("#scroll-progress-bar"));

// 4. Scroll-spy-free polish: calm reveal, lite tilt, soft glow.
initReveal();
initTiltLite();
initGlowLite();

// 4b. Event countdown (26 Nov, 9:00 AM IST — see EVENT_COUNTDOWN in content.ts).
initCountdown();

// 5. Fixed fullscreen rotating 3D background behind the whole page
//    (renders a single still frame if the user prefers reduced motion).
const webglContainer = $("#webgl-canvas-container");
if (webglContainer) initBackgroundScene(webglContainer);

// 6. Intro overlay + replay button.
const intro = new IntroController(sfx);
intro.start();
$("#replay-intro-btn")?.addEventListener("click", () => intro.replay());
