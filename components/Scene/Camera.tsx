// // components/Scene/Camera.tsx
// // The most critical component — drives the entire 3D experience.
// //
// // Camera movement is split into TWO independent systems:
// //
// //  1. SCROLL SYSTEM (GSAP ScrollTrigger)
// //     Defines keyframes per section. GSAP smoothly tweens between them
// //     based on scroll position. This is the "story" camera path.
// //
// //  2. MOUSE PARALLAX SYSTEM (per-frame lerp in useFrame)
// //     A secondary subtle offset applied ON TOP of the scroll camera.
// //     As the mouse moves, the camera gently tilts ±a few degrees,
// //     giving depth and life to the scene.
// //
// // The two systems compose additively:
// //   finalPosition = scrollPosition + mouseOffset
// //   finalLookAt   = scrollLookAt   + mouseLookAt

// 'use client';

// import { useRef, useEffect, MutableRefObject } from 'react';
// import { useThree, useFrame } from '@react-three/fiber';
// import * as THREE from 'three';
// import gsap from 'gsap';
// import ScrollTrigger from 'gsap/ScrollTrigger';

// import { SECTIONS, PARALLAX } from '@/lib/constants';
// import type { MouseState } from '@/hooks/useMouseParallax';

// gsap.registerPlugin(ScrollTrigger);

// interface CameraProps {
//   mouseRef: MutableRefObject<MouseState>;
// }

// export default function Camera({ mouseRef }: CameraProps) {
//   const { camera } = useThree();

//   // ─── Camera state refs (not React state — updated every frame) ───────────
//   // scrollPos: where GSAP puts the camera based on scroll
//   const scrollPos    = useRef(new THREE.Vector3(...SECTIONS[0].cameraPosition.toArray()));
//   const scrollLookAt = useRef(new THREE.Vector3(...SECTIONS[0].cameraLookAt.toArray()));
//   // Current actual camera position (lerped toward scrollPos + mouseOffset)
//   const currentPos   = useRef(new THREE.Vector3(...SECTIONS[0].cameraPosition.toArray()));
//   const currentLookAt = useRef(new THREE.Vector3(...SECTIONS[0].cameraLookAt.toArray()));

//   // Scratch vectors (avoid GC pressure in hot loop)
//   const _targetPos  = new THREE.Vector3();
//   const _targetLook = new THREE.Vector3();
//   const _mouseOffset = new THREE.Vector3();

//   // ─── GSAP ScrollTrigger timeline ─────────────────────────────────────────
//   useEffect(() => {
//     // Set initial camera position
//     camera.position.copy(SECTIONS[0].cameraPosition);
//     camera.lookAt(SECTIONS[0].cameraLookAt);

//     // ─── Build a GSAP timeline that scrubs through sections ──────────────
//     // Instead of multiple separate ScrollTriggers, we use ONE timeline
//     // pinned to the page. Each section adds a tween segment.
//     // This ensures smooth, sequenced transitions without conflicts.

//     const tl = gsap.timeline({
//       scrollTrigger: {
//         trigger: '#scroll-container',
//         start: 'top top',
//         end: 'bottom bottom',
//         scrub: 1.5,           // Lag behind scroll by 1.5s — cinematic feel
//         invalidateOnRefresh: true,
//       },
//     });

//     // Tween between each section's camera position + look-at
//     SECTIONS.forEach((section, i) => {
//       if (i === 0) return; // Skip first (starting position)

//       const prev = SECTIONS[i - 1];
//       const duration = section.scrollRange[1] - section.scrollRange[0]; // Normalized duration

//       tl.to(
//         scrollPos.current,
//         {
//           x: section.cameraPosition.x,
//           y: section.cameraPosition.y,
//           z: section.cameraPosition.z,
//           duration,
//           ease: 'power2.inOut',
//           onUpdate: () => {
//             // scrollPos.current is being mutated by GSAP — useFrame will pick it up
//           },
//         },
//         (i - 1) * duration // Stagger in timeline
//       ).to(
//         scrollLookAt.current,
//         {
//           x: section.cameraLookAt.x,
//           y: section.cameraLookAt.y,
//           z: section.cameraLookAt.z,
//           duration,
//           ease: 'power2.inOut',
//         },
//         (i - 1) * duration
//       );
//     });

//     return () => {
//       tl.kill();
//       ScrollTrigger.getAll().forEach((t) => t.kill());
//     };
//   }, [camera]);

//   // ─── Per-frame update ─────────────────────────────────────────────────────
//   // This runs every frame inside the R3F render loop.
//   // We compose scroll position + mouse offset, then lerp the camera.
//   useFrame((_, delta) => {
//     const { x: mx, y: my } = mouseRef.current;
//     const { strength } = PARALLAX;

//     // Mouse offset — small horizontal/vertical camera shift
//     _mouseOffset.set(mx * strength * 8, my * strength * 4, 0);

//     // Target position = GSAP scroll position + mouse offset
//     _targetPos.copy(scrollPos.current).add(_mouseOffset);

//     // Target look-at = section look-at + slight mouse influence
//     _targetLook.copy(scrollLookAt.current).add(
//       new THREE.Vector3(mx * 1.5, my * 1.0, 0)
//     );

//     // Lerp current position → target (speed tied to delta for frame-rate independence)
//     const lerpSpeed = Math.min(delta * 3.5, 1);
//     currentPos.current.lerp(_targetPos, lerpSpeed);
//     currentLookAt.current.lerp(_targetLook, lerpSpeed);

//     // Apply to camera
//     camera.position.copy(currentPos.current);
//     camera.lookAt(currentLookAt.current);
//   });

//   return null; // Camera logic only — no mesh output
// }

// components/Scene/Camera.tsx — UPGRADED
// Cinematic camera system with 4 independent layers:
//
//  1. SCROLL PATH (GSAP timeline scrub)
//     Per-section keyframes. scrub:1.5 gives "heavy" cinematic lag.
//
//  2. MOUSE PARALLAX (per-frame lerp)
//     Additive offset on top of scroll path.
//
//  3. CAMERA ROLL (Z-axis tilt)
//     Based on lateral camera movement between sections.
//     Left-moving camera tilts left — like a film crane.
//
//  4. MICRO-SHAKE
//     Tiny high-frequency jitter scaled by scroll velocity.
//     Almost imperceptible but adds life — like a hand-held camera.
//
//  5. FOV ANIMATION
//     Zooms in/out per section (60° → 55° → 68° → 52°).
//     Wide feels expansive; narrow feels tense/dramatic.

'use client';

import { useRef, useEffect, MutableRefObject } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

import { SECTIONS, PARALLAX } from '@/lib/constants';
import type { MouseState } from '@/hooks/useMouseParallax';

gsap.registerPlugin(ScrollTrigger);

// Per-section FOV values — tuned for narrative feel
const SECTION_FOV = [60, 55, 68, 52];

interface CameraProps {
  mouseRef: MutableRefObject<MouseState>;
}

export default function Camera({ mouseRef }: CameraProps) {
  const { camera } = useThree();

  // ─── State refs (mutated by GSAP + useFrame) ──────────────────────────────
  const scrollPos    = useRef(SECTIONS[0].cameraPosition.clone());
  const scrollLookAt = useRef(SECTIONS[0].cameraLookAt.clone());
  const currentPos   = useRef(SECTIONS[0].cameraPosition.clone());
  const currentLook  = useRef(SECTIONS[0].cameraLookAt.clone());

  // FOV proxy for GSAP tweening
  const fovState     = useRef({ value: SECTION_FOV[0] });
  // Roll proxy
  const rollState    = useRef({ value: 0, target: 0 });
  // Velocity tracking for shake
  const prevScrollY  = useRef(0);
  const scrollVel    = useRef(0);

  // Scratch vectors — allocated once, reused every frame (no GC)
  const _target  = useRef(new THREE.Vector3());
  const _look    = useRef(new THREE.Vector3());
  const _offset  = useRef(new THREE.Vector3());

  // ─── GSAP master timeline ─────────────────────────────────────────────────
  useEffect(() => {
    camera.position.copy(SECTIONS[0].cameraPosition);
    camera.lookAt(SECTIONS[0].cameraLookAt);

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#scroll-container',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.5,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          // Track velocity for shake
          scrollVel.current = self.getVelocity() * 0.0001;
        },
      },
    });

    SECTIONS.forEach((section, i) => {
      if (i === 0) return;

      // Compute lateral movement direction for roll
      const prevPos = SECTIONS[i - 1].cameraPosition;
      const lateralDelta = section.cameraPosition.x - prevPos.x;
      const targetRoll = lateralDelta * -0.018; // Invert: move right → tilt left

      const dur = section.scrollRange[1] - section.scrollRange[0];
      const pos = (i - 1) * dur;

      // Camera position
      tl.to(scrollPos.current,    { x: section.cameraPosition.x, y: section.cameraPosition.y, z: section.cameraPosition.z, duration: dur, ease: 'power3.inOut' }, pos)
        .to(scrollLookAt.current, { x: section.cameraLookAt.x,   y: section.cameraLookAt.y,   z: section.cameraLookAt.z,   duration: dur, ease: 'power3.inOut' }, pos)
        // FOV zoom
        .to(fovState.current,     { value: SECTION_FOV[i], duration: dur * 0.5, ease: 'power2.inOut' }, pos)
        // Roll: tilt in, then return to 0
        .to(rollState.current,    { target: targetRoll, duration: dur * 0.3, ease: 'power2.out' }, pos)
        .to(rollState.current,    { target: 0, duration: dur * 0.5, ease: 'power2.inOut' }, pos + dur * 0.4);
    });

    return () => { tl.kill(); ScrollTrigger.getAll().forEach(t => t.kill()); };
  }, [camera]);

  // ─── Per-frame compositing ────────────────────────────────────────────────
  useFrame(({ clock }, delta) => {
    const t   = clock.getElapsedTime();
    const { x: mx, y: my } = mouseRef.current;
    const { strength } = PARALLAX;

    // ── 1. Mouse parallax offset ─────────────────────────────────────────
    _offset.current.set(mx * strength * 8, my * strength * 4, 0);

    // ── 2. Compose: scroll + mouse → target position ─────────────────────
    _target.current.copy(scrollPos.current).add(_offset.current);
    _look.current.copy(scrollLookAt.current).add(
      new THREE.Vector3(mx * 1.4, my * 0.9, 0)
    );

    // ── 3. Micro-shake (scaled by scroll velocity) ────────────────────────
    const shakeAmt = Math.min(Math.abs(scrollVel.current) * 0.4, 0.04);
    if (shakeAmt > 0.001) {
      _target.current.x += (Math.random() - 0.5) * shakeAmt;
      _target.current.y += (Math.random() - 0.5) * shakeAmt * 0.6;
    }

    // ── 4. Lerp camera towards target ─────────────────────────────────────
    const speed = Math.min(delta * 3.5, 1);
    currentPos.current.lerp(_target.current, speed);
    currentLook.current.lerp(_look.current,  speed);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLook.current);

    // ── 5. Roll (smooth lerp of roll.value → roll.target) ─────────────────
    rollState.current.value += (rollState.current.target - rollState.current.value) * 0.06;
    camera.rotation.z = rollState.current.value;

    // ── 6. FOV animation ──────────────────────────────────────────────────
    const cam = camera as THREE.PerspectiveCamera;
    if (Math.abs(cam.fov - fovState.current.value) > 0.01) {
      cam.fov += (fovState.current.value - cam.fov) * 0.04;
      cam.updateProjectionMatrix();
    }
  });

  return null;
}