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

/**
 * Entry point — replaces the original single <script> blob at the bottom
 * of index.html. Everything is wired up here, in dependency order:
 * render content first, then observe/animate it.
 */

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

// 5. Fixed fullscreen rotating 3D background behind the whole page
//    (renders a single still frame if the user prefers reduced motion).
const webglContainer = $("#webgl-canvas-container");
if (webglContainer) initBackgroundScene(webglContainer);

// 6. Intro overlay + replay button.
const intro = new IntroController(sfx);
intro.start();
$("#replay-intro-btn")?.addEventListener("click", () => intro.replay());
