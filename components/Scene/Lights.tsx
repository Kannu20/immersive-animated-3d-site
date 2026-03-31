// // components/Scene/Lights.tsx
// // Multi-layered lighting setup that animates with scroll.
// //
// // Layers:
// //  • Ambient light     — base fill, prevents pure black shadows
// //  • Directional light — main key light with shadows
// //  • 4x Point lights   — colored accent lights (cyan, gold, plasma, aurora)
// //                        positioned around the scene for dramatic effect
// //  • Hemisphere light  — sky/ground gradient for environmental realism
// //
// // Point lights subtly animate position via sine waves —
// // giving the scene organic, breathing life.

// 'use client';

// import { useRef, useEffect } from 'react';
// import { useFrame } from '@react-three/fiber';
// import * as THREE from 'three';
// import gsap from 'gsap';
// import ScrollTrigger from 'gsap/ScrollTrigger';
// import { COLORS, SECTIONS } from '@/lib/constants';

// gsap.registerPlugin(ScrollTrigger);

// export default function Lights() {
//   // ─── Refs to all light objects ────────────────────────────────────────────
//   const ambientRef    = useRef<THREE.AmbientLight>(null!);
//   const dirRef        = useRef<THREE.DirectionalLight>(null!);
//   const pointCyanRef  = useRef<THREE.PointLight>(null!);
//   const pointGoldRef  = useRef<THREE.PointLight>(null!);
//   const pointPlasmRef = useRef<THREE.PointLight>(null!);
//   const pointAuroRef  = useRef<THREE.PointLight>(null!);
//   const hemiRef       = useRef<THREE.HemisphereLight>(null!);

//   // Proxy object GSAP tweens into
//   const lightState = useRef({ intensity: 1.0, colorShift: 0 });

//   // ─── Scroll-driven intensity ──────────────────────────────────────────────
//   useEffect(() => {
//     const tl = gsap.timeline({
//       scrollTrigger: {
//         trigger: '#scroll-container',
//         start: 'top top',
//         end: 'bottom bottom',
//         scrub: 2,
//       },
//     });

//     // Animate light intensity across sections
//     SECTIONS.forEach((section, i) => {
//       if (i === 0) return;
//       tl.to(
//         lightState.current,
//         {
//           intensity: section.lightIntensity,
//           colorShift: i / SECTIONS.length,
//           duration: section.scrollRange[1] - section.scrollRange[0],
//           ease: 'none',
//         },
//         (i - 1) * (section.scrollRange[1] - section.scrollRange[0])
//       );
//     });

//     return () => { tl.kill(); };
//   }, []);

//   // ─── Per-frame light animation ────────────────────────────────────────────
//   useFrame(({ clock }) => {
//     const t = clock.getElapsedTime();
//     const { intensity } = lightState.current;

//     // Ambient — warm base fill
//     if (ambientRef.current) {
//       ambientRef.current.intensity = 0.15 * intensity;
//     }

//     // Directional — main key
//     if (dirRef.current) {
//       dirRef.current.intensity = 0.8 * intensity;
//       // Slowly rotate key light for cinematic drama
//       dirRef.current.position.set(
//         Math.sin(t * 0.05) * 15,
//         10,
//         Math.cos(t * 0.05) * 15
//       );
//     }

//     // Point lights — orbiting + pulsing
//     if (pointCyanRef.current) {
//       pointCyanRef.current.position.set(
//         Math.sin(t * 0.4) * 8,
//         Math.sin(t * 0.3) * 3 + 2,
//         Math.cos(t * 0.4) * 6
//       );
//       pointCyanRef.current.intensity = (1 + Math.sin(t * 0.7) * 0.3) * 4 * intensity;
//     }

//     if (pointGoldRef.current) {
//       pointGoldRef.current.position.set(
//         Math.cos(t * 0.3) * 10 - 4,
//         Math.sin(t * 0.5) * 2 + 1,
//         Math.sin(t * 0.3) * 8
//       );
//       pointGoldRef.current.intensity = (1 + Math.cos(t * 0.9) * 0.2) * 3 * intensity;
//     }

//     if (pointPlasmRef.current) {
//       pointPlasmRef.current.position.set(
//         Math.sin(t * 0.2 + 2) * 12,
//         Math.cos(t * 0.4) * 4,
//         Math.sin(t * 0.6) * 5 - 3
//       );
//       pointPlasmRef.current.intensity = (1 + Math.sin(t * 1.1) * 0.4) * 2.5 * intensity;
//     }

//     if (pointAuroRef.current) {
//       pointAuroRef.current.position.set(
//         Math.cos(t * 0.5 + 1) * 7,
//         Math.sin(t * 0.2) * 2 + 4,
//         Math.cos(t * 0.3 + 3) * 9
//       );
//       pointAuroRef.current.intensity = (1 + Math.cos(t * 0.6) * 0.3) * 3.5 * intensity;
//     }
//   });

//   return (
//     <>
//       {/* ─── Hemisphere — environmental sky/ground gradient ─── */}
//       <hemisphereLight
//         ref={hemiRef}
//         args={[0x0a1628, 0x000204, 0.3]}
//       />

//       {/* ─── Ambient — minimal fill light ─── */}
//       <ambientLight ref={ambientRef} color={0x0a1f3d} intensity={0.15} />

//       {/* ─── Directional — key light with shadows ─── */}
//       <directionalLight
//         ref={dirRef}
//         color={0xffffff}
//         intensity={0.8}
//         position={[10, 10, 10]}
//         castShadow
//         shadow-mapSize={[1024, 1024]}
//         shadow-camera-near={0.5}
//         shadow-camera-far={100}
//         shadow-camera-left={-20}
//         shadow-camera-right={20}
//         shadow-camera-top={20}
//         shadow-camera-bottom={-20}
//         shadow-bias={-0.001}
//       />

//       {/* ─── Accent point lights ─── */}
//       <pointLight
//         ref={pointCyanRef}
//         color={COLORS.cyan}
//         intensity={4}
//         distance={30}
//         decay={2}
//       />

//       <pointLight
//         ref={pointGoldRef}
//         color={COLORS.gold}
//         intensity={3}
//         distance={25}
//         decay={2}
//       />

//       <pointLight
//         ref={pointPlasmRef}
//         color={COLORS.plasma}
//         intensity={2.5}
//         distance={28}
//         decay={2}
//       />

//       <pointLight
//         ref={pointAuroRef}
//         color={COLORS.aurora}
//         intensity={3.5}
//         distance={22}
//         decay={2}
//       />
//     </>
//   );
// }


// components/Scene/Lights.tsx — UPGRADED
// Lights + HDR IBL environment.
//
// NEW: drei Environment component provides PMREM-based IBL (image-based lighting).
// This makes ALL PBR materials (metalness/roughness) react to a real HDR panorama.
// The night preset gives perfect deep-space ambient reflections.
//
// Existing point lights kept + tuned for better performance:
//   • Reduced distance + higher intensity = faster GPU attenuation
//   • Shadow map only on directional (not points) — saves 4 shadow passes

'use client';

import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import { COLORS, SECTIONS } from '@/lib/constants';

gsap.registerPlugin(ScrollTrigger);

export default function Lights() {
  const ambientRef   = useRef<THREE.AmbientLight>(null!);
  const dirRef       = useRef<THREE.DirectionalLight>(null!);
  const pointARef    = useRef<THREE.PointLight>(null!);
  const pointBRef    = useRef<THREE.PointLight>(null!);
  const pointCRef    = useRef<THREE.PointLight>(null!);
  const pointDRef    = useRef<THREE.PointLight>(null!);

  const lightState   = useRef({ intensity: 1.0 });

  useEffect(() => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#scroll-container',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 2,
      },
    });

    SECTIONS.forEach((s, i) => {
      if (i === 0) return;
      tl.to(lightState.current, {
        intensity: s.lightIntensity,
        duration: s.scrollRange[1] - s.scrollRange[0],
        ease: 'none',
      }, (i - 1) * (s.scrollRange[1] - s.scrollRange[0]));
    });

    return () => { tl.kill(); };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const { intensity } = lightState.current;

    if (ambientRef.current) ambientRef.current.intensity = 0.12 * intensity;

    if (dirRef.current) {
      dirRef.current.intensity = 0.9 * intensity;
      dirRef.current.position.set(Math.sin(t * 0.04) * 18, 12, Math.cos(t * 0.04) * 18);
    }

    if (pointARef.current) {
      pointARef.current.position.set(Math.sin(t*0.38)*9, Math.sin(t*0.28)*3+2, Math.cos(t*0.38)*7);
      pointARef.current.intensity = (1 + Math.sin(t*0.65)*0.3) * 5 * intensity;
    }
    if (pointBRef.current) {
      pointBRef.current.position.set(Math.cos(t*0.28)*11-4, Math.sin(t*0.48)*2+1, Math.sin(t*0.28)*9);
      pointBRef.current.intensity = (1 + Math.cos(t*0.85)*0.25) * 3.5 * intensity;
    }
    if (pointCRef.current) {
      pointCRef.current.position.set(Math.sin(t*0.18+2)*13, Math.cos(t*0.38)*4, Math.sin(t*0.55)*6-3);
      pointCRef.current.intensity = (1 + Math.sin(t*1.05)*0.4) * 3 * intensity;
    }
    if (pointDRef.current) {
      pointDRef.current.position.set(Math.cos(t*0.45+1)*8, Math.sin(t*0.18)*2+4, Math.cos(t*0.28+3)*10);
      pointDRef.current.intensity = (1 + Math.cos(t*0.55)*0.3) * 4 * intensity;
    }
  });

  return (
    <>
      {/* ─── HDR Image-Based Lighting ─────────────────────────────────────────
          background={false}: HDR used only for reflections, not as sky background.
          environmentIntensity={0.4}: Subtle — just enough for metallic reflections.
          preset="night" gives a dark sky with distant city lights — perfect.    ─── */}
      <Environment
        preset="night"
        background={false}
        environmentIntensity={0.45}
      />

      {/* ─── Fill ─── */}
      <ambientLight ref={ambientRef} color={0x0a1f3d} intensity={0.12} />
      <hemisphereLight args={[0x0a1628, 0x000204, 0.25]} />

      {/* ─── Key light with shadows ─── */}
      <directionalLight
        ref={dirRef}
        color={0xffffff}
        intensity={0.9}
        position={[10, 12, 10]}
        castShadow
        shadow-mapSize={[512, 512]}   // Reduced from 1024 — saves memory
        shadow-camera-near={0.5}
        shadow-camera-far={80}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-bias={-0.001}
      />

      {/* ─── Accent point lights (no shadows — perf) ─── */}
      <pointLight ref={pointARef} color={COLORS.cyan}   intensity={5}   distance={22} decay={2} />
      <pointLight ref={pointBRef} color={COLORS.gold}   intensity={3.5} distance={20} decay={2} />
      <pointLight ref={pointCRef} color={COLORS.plasma} intensity={3}   distance={24} decay={2} />
      <pointLight ref={pointDRef} color={COLORS.aurora} intensity={4}   distance={18} decay={2} />
    </>
  );
}