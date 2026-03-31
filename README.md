# VOID — Immersive 3D Website

A production-grade immersive 3D website built with Next.js 14, React Three Fiber, GSAP, and Lenis.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| 3D Rendering | React Three Fiber + Three.js |
| Animation | GSAP + ScrollTrigger |
| Smooth Scroll | Lenis |
| Post-Processing | @react-three/postprocessing |
| Styling | Tailwind CSS + CSS Variables |
| Language | TypeScript |

---

## Project Structure

```
immersive-3d-site/
├── app/
│   ├── globals.css          # Global styles, CSS variables, animations
│   ├── layout.tsx           # Root layout with LenisProvider
│   └── page.tsx             # Main page — composes Scene + Overlay
│
├── components/
│   ├── Providers/
│   │   └── LenisProvider.tsx    # Lenis + GSAP ticker integration
│   │
│   ├── Scene/
│   │   ├── index.tsx            # R3F Canvas (entry point)
│   │   ├── Camera.tsx           # Scroll + mouse camera controller
│   │   ├── Lights.tsx           # Ambient, directional, 4 point lights
│   │   ├── Environment.tsx      # Fog, particles, ground, grid
│   │   ├── FloatingObjects.tsx  # Interactive 3D meshes
│   │   └── PostProcessing.tsx   # Bloom, DoF, vignette, etc.
│   │
│   └── UI/
│       ├── Cursor.tsx           # Custom cursor (dot + ring)
│       ├── LoadingScreen.tsx    # Loading overlay
│       ├── Nav.tsx              # Fixed navigation with scroll-spy
│       ├── Overlay.tsx          # Composes all UI sections
│       └── sections/
│           ├── HeroSection.tsx
│           ├── AboutSection.tsx
│           ├── WorkSection.tsx
│           └── ContactSection.tsx
│
├── hooks/
│   ├── useScrollProgress.ts    # Normalized scroll 0→1
│   └── useMouseParallax.ts     # Smooth mouse tracking (-1→1)
│
└── lib/
    └── constants.ts            # Section configs, colors, object configs
```

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Architecture: How It Works

### 1. Two-Layer Architecture

The app has two completely independent layers that never block each other:

```
Layer 1 (z:0)  — Fixed 3D Canvas (Three.js)
Layer 2 (z:10) — Scrollable HTML UI (React)
```

The canvas is `position: fixed` so it never moves. The HTML overlay has `min-height: 400vh` which creates the scrollable area. Scrolling the page drives the GSAP timeline which moves the camera.

### 2. Camera System

The camera has two additive inputs:

**Scroll Input (GSAP ScrollTrigger):**
- One master timeline covers the full scroll range (0% → 100%)
- Each section adds a tween segment to that timeline
- `scrub: 1.5` creates a 1.5s lag — the camera "feels heavy"

**Mouse Input (per-frame lerp):**
- Mouse position normalized to -1 → +1
- Smoothed with `lerp(current, target, 0.08)` per frame
- Added on top of scroll position as a small offset
- Creates the parallax "look around" effect

```
finalPos = lerpToward(scrollPos + mouseOffset, speed=3.5)
```

### 3. Lenis + GSAP Sync

```
Lenis.raf() → GSAP.ticker → ScrollTrigger.update()
```

All three share the same rAF call via `gsap.ticker.add()`. This prevents frame doubling and scroll jank that occurs when mixing scroll libraries with GSAP independently.

### 4. Post-Processing Pipeline

```
Scene → SMAA → Bloom → DepthOfField → ChromaticAberration → Noise → Vignette → Screen
```

- **SMAA**: Better AA than MSAA in WebGL2 (no MSAA on post-proc buffers)
- **Bloom**: HDR glow on emissive objects. `luminanceThreshold: 0.65` means only very bright surfaces bloom
- **DoF**: Focal plane shifts between sections via GSAP timeline
- **Chromatic Aberration**: RGB channel split — classic digital lens feel
- **Noise**: 4% film grain — makes the scene feel tactile
- **Vignette**: Dark edges focus attention to center

### 5. Performance Strategy

| Technique | Benefit |
|---|---|
| `dpr={Math.min(devicePixelRatio, 2)}` | Caps at 2x — prevents 3x on Apple devices |
| `antialias: false` | SMAA in post-proc is better |
| `stencil: false` | Saves framebuffer memory |
| `AdaptiveDpr` | Drops DPR if FPS < 60 |
| Shared geometry | `useMemo` prevents geometry recreations |
| Single useFrame parent | Reduces R3F scheduler overhead |
| `depthWrite: false` on particles | Prevents Z-fighting |
| Additive blending on particles | GPU-efficient transparency |

---

## Customization Guide

### Add a New Section

1. Add config to `lib/constants.ts` SECTIONS array
2. Create `components/UI/sections/NewSection.tsx`
3. Add to `components/UI/Overlay.tsx`
4. Increase `min-height` in Overlay to `500vh`

### Change Camera Paths

Edit `SECTIONS[].cameraPosition` and `.cameraLookAt` in `lib/constants.ts`.

### Tune Post-Processing

Edit `components/Scene/PostProcessing.tsx`:
- `luminanceThreshold` — how bright for bloom (lower = more bloom)
- `intensity` — bloom strength
- `bokehScale` — DoF blur amount
- `offset` in ChromaticAberration — RGB fringe width

### Add New Objects

Add entries to `FLOATING_OBJECTS` in `lib/constants.ts`.

---

## Suggestions for Further Improvement

### Shaders
- **Custom vertex shader** on the grid for a traveling wave effect
- **Fresnel shader** on objects — glowing edges that face away from camera
- **Noise displacement** — organic mesh warping over time
- **Custom particle shader** with GPU-simulated motion (THREE.Points → shader)

### Physics
- **Rapier physics** via `@react-three/rapier` — objects collide/fall
- **Mouse attractor** — objects drift toward mouse position
- **Spring physics** — Verlet integration for organic motion

### Advanced Effects
- **Screen-space reflections** (SSR) via custom post-process
- **God rays** — volumetric light shafts
- **Trail renderer** — objects leave glowing trails on fast movement
- **GPGPU particles** — 100k+ particles on GPU texture

### UX
- **Touch/gyroscope** — mobile parallax from device tilt
- **Audio reactive** — Web Audio API driving object scale/intensity
- **Transition shader** — fullscreen wipe between sections using GLSL

---

## Browser Support

| Browser | Status |
|---|---|
| Chrome 100+ | ✅ Full support |
| Firefox 100+ | ✅ Full support |
| Safari 16+ | ✅ (WebGL2 required) |
| Mobile Chrome | ✅ (reduced DPR auto) |
| Mobile Safari | ⚠️ Reduced post-processing |
