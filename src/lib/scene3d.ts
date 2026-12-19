import * as THREE from "three";
import { clamp, lerp, prefersReducedMotion } from "./dom";

/**
 * Fixed fullscreen rotating 3D background — restored to match the original site.
 *
 * This is a faithful TypeScript port of the original `init3DWorld()`:
 *  - Exponential fog matched to the page background (#f8fafc)
 *  - Outer wireframe icosahedron + inner core, two tilted torus rings
 *  - 1,800 coloured particles, floor grid, 18 floating wireframe shapes
 *  - The whole group perpetually rotates; mouse adds a gentle parallax
 *  - Scroll drives the camera (forward dolly + rise + slight roll/sway),
 *    exactly like the original — so the world keeps moving behind the
 *    cards as you scroll down the page.
 *
 * The canvas is `position: fixed` behind everything (z-index 1, main
 * content z-10) and `pointer-events: none`. Section backgrounds are
 * translucent (see index.html) and cards are solid white, so the
 * animation stays visible in the gaps/behind panels while card text
 * remains readable — the same balance as the original design.
 *
 * Small invisible improvements over the original (no visual difference):
 *  - Pauses rendering while the tab is hidden.
 *  - `prefers-reduced-motion`: renders one still frame instead of animating.
 *  - Full disposal of geometries/materials/renderer on teardown.
 *  - The original's Ambient/Point lights were kept out: every material in
 *    the scene is MeshBasicMaterial/PointsMaterial, which ignores lights —
 *    they had zero effect on the render.
 */

export interface BackgroundSceneHandle {
  dispose: () => void;
}

const PALETTE: readonly number[] = [0x0284c7, 0x4338ca, 0x7c3aed, 0x059669, 0xd97706];

interface FloatingNode {
  mesh: THREE.Mesh;
  rotSpeedX: number;
  rotSpeedY: number;
}

export function initBackgroundScene(container: HTMLElement): BackgroundSceneHandle | null {
  const reducedMotion = prefersReducedMotion();

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xf8fafc, 0.012);

  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000,
  );
  camera.position.set(0, 0, 28);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.domElement.setAttribute("aria-hidden", "true");
  container.appendChild(renderer.domElement);

  // --- Central rotating hologram group ------------------------------------
  const holoGroup = new THREE.Group();
  scene.add(holoGroup);

  const icoMesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(7.5, 1),
    new THREE.MeshBasicMaterial({
      color: 0x0284c7,
      wireframe: true,
      transparent: true,
      opacity: 0.38,
    }),
  );
  holoGroup.add(icoMesh);

  const innerCoreMesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(3.5, 0),
    new THREE.MeshBasicMaterial({
      color: 0x4f46e5,
      wireframe: true,
      transparent: true,
      opacity: 0.6,
    }),
  );
  holoGroup.add(innerCoreMesh);

  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(12, 0.06, 16, 100),
    new THREE.MeshBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.45 }),
  );
  ring1.rotation.x = Math.PI / 3;
  holoGroup.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(14, 0.05, 16, 100),
    new THREE.MeshBasicMaterial({ color: 0x7c3aed, transparent: true, opacity: 0.4 }),
  );
  ring2.rotation.y = Math.PI / 4;
  holoGroup.add(ring2);

  // --- Particles ------------------------------------------------------------
  const particleCount = 1800;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const palette = PALETTE.map((hex) => new THREE.Color(hex));

  for (let i = 0; i < particleCount; i++) {
    const r = 8 + Math.random() * 32;
    const theta = Math.random() * Math.PI * 2;
    positions[i * 3] = r * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(theta);
    positions[i * 3 + 2] = (Math.random() - 0.5) * 140;

    const c = palette[Math.floor(Math.random() * palette.length)]!;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const particlePoints = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({
      size: 0.42,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    }),
  );
  scene.add(particlePoints);

  // --- Floor grid -----------------------------------------------------------
  const gridHelper = new THREE.GridHelper(160, 40, 0x94a3b8, 0xe2e8f0);
  gridHelper.position.y = -18;
  scene.add(gridHelper);

  // --- Floating wireframe shapes --------------------------------------------
  const nodesGroup = new THREE.Group();
  scene.add(nodesGroup);

  const nodeGeometries: THREE.BufferGeometry[] = [
    new THREE.OctahedronGeometry(1.6, 0),
    new THREE.TetrahedronGeometry(1.4, 0),
    new THREE.BoxGeometry(1.8, 1.8, 1.8),
  ];

  const floatingNodes: FloatingNode[] = [];
  for (let i = 0; i < 18; i++) {
    const mesh = new THREE.Mesh(
      nodeGeometries[i % nodeGeometries.length]!,
      new THREE.MeshBasicMaterial({
        color: PALETTE[i % PALETTE.length],
        wireframe: true,
        transparent: true,
        opacity: 0.45,
      }),
    );
    mesh.position.set(
      (Math.random() - 0.5) * 45,
      (Math.random() - 0.5) * 60,
      (Math.random() - 0.5) * 80,
    );
    nodesGroup.add(mesh);
    floatingNodes.push({
      mesh,
      rotSpeedX: (Math.random() - 0.5) * 0.025,
      rotSpeedY: (Math.random() - 0.5) * 0.025,
    });
  }

  // --- Motion state ---------------------------------------------------------
  let mouseX = 0;
  let mouseY = 0;
  let targetMouseX = 0;
  let targetMouseY = 0;
  let currentScrollProgress = 0;
  let targetScrollProgress = 0;
  let rafId = 0;
  let disposed = false;

  const updateScrollProgress = (): void => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const raw = docHeight > 0 ? window.scrollY / docHeight : 0;
    targetScrollProgress = clamp(raw, 0, 1);
  };

  const onMouseMove = (event: MouseEvent): void => {
    targetMouseX = clamp(event.clientX / window.innerWidth - 0.5, -0.5, 0.5) * 2;
    targetMouseY = clamp(event.clientY / window.innerHeight - 0.5, -0.5, 0.5) * 2;
  };

  const onResize = (): void => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  };

  window.addEventListener("mousemove", onMouseMove, { passive: true });
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("resize", onResize);
  updateScrollProgress();

  const clock = new THREE.Clock();

  const renderFrame = (elapsedTime: number): void => {
    mouseX = lerp(mouseX, targetMouseX, 0.05);
    mouseY = lerp(mouseY, targetMouseY, 0.05);

    currentScrollProgress = clamp(
      lerp(currentScrollProgress, targetScrollProgress, 0.06),
      0,
      1,
    );
    const p = currentScrollProgress;

    // Perpetual rotation of the hologram group (+ scroll influence on rings)
    holoGroup.rotation.y = elapsedTime * 0.12 + mouseX * 0.3;
    holoGroup.rotation.x = elapsedTime * 0.08 + mouseY * 0.2;
    ring1.rotation.z = elapsedTime * 0.15 + p * 3;
    ring2.rotation.x = -elapsedTime * 0.12 - p * 2.5;

    for (const node of floatingNodes) {
      node.mesh.rotation.x += node.rotSpeedX;
      node.mesh.rotation.y += node.rotSpeedY;
    }

    // Scroll-driven camera flight (same path as the original site)
    camera.position.z = 28 - p * 35;
    camera.position.y = -p * 22;
    camera.position.x = Math.sin(p * Math.PI * 2) * 8 + mouseX * 2.5;
    camera.rotation.z = Math.sin(p * Math.PI) * 0.15;
    camera.lookAt(0, -p * 20, -p * 20);

    particlePoints.rotation.y = elapsedTime * 0.03 + p * 1.5;

    renderer.render(scene, camera);
  };

  if (reducedMotion) {
    // One still frame at the top-of-page camera position; no loop, no flight.
    renderFrame(0);
  } else {
    const animate = (): void => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return; // paused while tab is in the background
      renderFrame(clock.getElapsedTime());
    };
    rafId = requestAnimationFrame(animate);
  }

  return {
    dispose(): void {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", onResize);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          const material = obj.material;
          if (Array.isArray(material)) material.forEach((m) => m.dispose());
          else material.dispose();
        }
      });
      nodeGeometries.forEach((geo) => geo.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
