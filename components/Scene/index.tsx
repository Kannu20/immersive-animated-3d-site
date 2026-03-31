// // components/Scene/index.tsx
// // The main Three.js scene mounted as a fixed fullscreen canvas.
// //
// // Renders with React Three Fiber (R3F) — a React reconciler for Three.js.
// // All child components (Camera, Lights, etc.) are R3F components that live
// // inside the Canvas and have access to the Three.js scene graph.

// 'use client';

// import { Suspense, useEffect, useRef } from 'react';
// import { Canvas } from '@react-three/fiber';
// import { AdaptiveDpr, AdaptiveEvents, Preload } from '@react-three/drei';
// import gsap from 'gsap';
// import ScrollTrigger from 'gsap/ScrollTrigger';

// import Camera from './Camera';
// import Lights from './Lights';
// import Environment from './Environment';
// import FloatingObjects from './FloatingObjects';
// import PostProcessing from './PostProcessing';
// import { COLORS, PERF } from '@/lib/constants';
// import { useMouseParallax } from '@/hooks/useMouseParallax';

// gsap.registerPlugin(ScrollTrigger);

// export default function Scene() {
//   const mouseRef = useMouseParallax();
//   const loadingRef = useRef(false);

//   // Signal the loading screen to hide once canvas is ready
//   useEffect(() => {
//     const timer = setTimeout(() => {
//       const screen = document.getElementById('loading-screen');
//       if (screen) screen.classList.add('hidden');
//     }, 2400); // Matches loading bar animation duration

//     return () => clearTimeout(timer);
//   }, []);

//   return (
//     <Canvas
//       // ─── Renderer Config ────────────────────────────────────────────────
//       gl={{
//         antialias:       PERF.antialias,     // Disabled — post-proc FXAA handles it
//         alpha:           false,
//         powerPreference: PERF.powerPreference,
//         stencil:         false,             // Unused — saves memory
//         depth:           true,
//       }}
//       dpr={PERF.pixelRatio}               // Cap at 2x for performance
//       shadows                              // Enable shadow maps
//       camera={{ fov: 60, near: 0.1, far: 200 }}

//       // ─── Style ──────────────────────────────────────────────────────────
//       style={{ width: '100%', height: '100%' }}

//       // ─── Performance ────────────────────────────────────────────────────
//       frameloop="always"                   // Always render (for smooth animations)
//       performance={{ min: 0.5 }}           // Allow DPR reduction if FPS drops

//       // ─── Scene Background ───────────────────────────────────────────────
//       onCreated={({ gl, scene }) => {
//         gl.setClearColor(COLORS.void, 1);
//         // Tone mapping for more cinematic look
//         gl.toneMapping = 4; // ACESFilmicToneMapping
//         gl.toneMappingExposure = 0.9;
//       }}
//     >
//       {/* ─── Adaptive performance — reduces quality on slow devices ─── */}
//       <AdaptiveDpr pixelated />
//       <AdaptiveEvents />

//       {/* ─── Camera with scroll + mouse control ─── */}
//       <Camera mouseRef={mouseRef} />

//       {/* ─── Lighting setup ─── */}
//       <Lights />

//       {/* ─── Environment (fog, grid, particles) ─── */}
//       <Suspense fallback={null}>
//         <Environment />
//       </Suspense>

//       {/* ─── Interactive floating 3D objects ─── */}
//       <Suspense fallback={null}>
//         <FloatingObjects mouseRef={mouseRef} />
//       </Suspense>

//       {/* ─── Post-processing (bloom, depth of field, vignette) ─── */}
//       <PostProcessing />

//       {/* ─── Preload all assets ─── */}
//       <Preload all />
//     </Canvas>
//   );
// }

// components/Scene/index.tsx — UPGRADED
// Wires all new components into the R3F Canvas.

'use client';

import { Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, AdaptiveEvents, Preload } from '@react-three/drei';

import Camera            from './Camera';
import Lights            from './Lights';
import Environment       from './Environment';
import FloatingObjects   from './FloatingObjects';
import DistortionObject  from './DistortionObject';
import GPUParticles      from './GPUParticles';
import InstancedDebris   from './InstancedDebris';
import PostProcessing    from './PostProcessing';
import SectionTransition from './SectionTransition';

import { COLORS, PERF } from '@/lib/constants';
import { useMouseParallax } from '@/hooks/useMouseParallax';

export default function Scene() {
  const mouseRef = useMouseParallax();

  // Dismiss loading screen after canvas initialises (~2.4s)
  useEffect(() => {
    const t = setTimeout(() => {
      document.getElementById('loading-screen')?.classList.add('hidden');
    }, 2400);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      {/* ─── Fullscreen R3F canvas ─── */}
      <Canvas
        gl={{
          antialias:       false,
          alpha:           false,
          powerPreference: PERF.powerPreference,
          stencil:         false,
          depth:           true,
        }}
        dpr={PERF.pixelRatio}
        shadows
        camera={{ fov: 60, near: 0.1, far: 200 }}
        style={{ width: '100%', height: '100%' }}
        frameloop="always"
        performance={{ min: 0.5 }}
        onCreated={({ gl }) => {
          gl.setClearColor(COLORS.void, 1);
          gl.toneMapping = 4;       // ACESFilmic
          gl.toneMappingExposure = 0.85;
        }}
      >
        <AdaptiveDpr pixelated />
        <AdaptiveEvents />

        {/* Camera: scroll + mouse + roll + shake + FOV */}
        <Camera mouseRef={mouseRef} />

        {/* Lighting + HDR IBL */}
        <Lights />

        {/* Environment: fog + grid + ground */}
        <Suspense fallback={null}>
          <Environment />
        </Suspense>

        {/* GPU Particle system: nebula + star layers */}
        <Suspense fallback={null}>
          <GPUParticles />
        </Suspense>

        {/* Background instanced debris (2 draw calls for 50 objects) */}
        <Suspense fallback={null}>
          <InstancedDebris />
        </Suspense>

        {/* Hero crystal — GLSL distortion + fresnel */}
        <Suspense fallback={null}>
          <DistortionObject mouseRef={mouseRef} />
        </Suspense>

        {/* Secondary floating objects — fresnel shader */}
        <Suspense fallback={null}>
          <FloatingObjects mouseRef={mouseRef} />
        </Suspense>

        {/* Post-processing: SMAA → Bloom → DoF → Noise → Vignette */}
        <PostProcessing />

        <Preload all />
      </Canvas>

      {/* ─── Section warp transition (HTML overlay, z-index 50) ─── */}
      <SectionTransition />
    </>
  );
}