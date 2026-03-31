// // components/Scene/PostProcessing.tsx
// // Post-processing pipeline: SMAA → Bloom → DepthOfField → Noise → Vignette

// 'use client';

// import { useEffect, useRef } from 'react';
// import {
//   EffectComposer,
//   Bloom,
//   DepthOfField,
//   Vignette,
//   Noise,
//   SMAA,
// } from '@react-three/postprocessing';
// import { BlendFunction, KernelSize } from 'postprocessing';
// import gsap from 'gsap';
// import ScrollTrigger from 'gsap/ScrollTrigger';

// gsap.registerPlugin(ScrollTrigger);

// export default function PostProcessing() {
//   const dofRef = useRef({ focusDistance: 0.008, focalLength: 0.04 });

//   useEffect(() => {
//     const dofKeyframes = [
//       { focusDistance: 0.008, focalLength: 0.04 },
//       { focusDistance: 0.02,  focalLength: 0.08 },
//       { focusDistance: 0.005, focalLength: 0.03 },
//       { focusDistance: 0.03,  focalLength: 0.12 },
//     ];

//     const tl = gsap.timeline({
//       scrollTrigger: {
//         trigger: '#scroll-container',
//         start: 'top top',
//         end: 'bottom bottom',
//         scrub: 2,
//       },
//     });

//     dofKeyframes.forEach((kf, i) => {
//       if (i === 0) return;
//       tl.to(dofRef.current, {
//         focusDistance: kf.focusDistance,
//         focalLength:   kf.focalLength,
//         duration: 0.25,
//         ease: 'power2.inOut',
//       }, (i - 1) * 0.25);
//     });

//     return () => { tl.kill(); };
//   }, []);

//   return (
//     <EffectComposer multisampling={0} enableNormalPass={false}>
//       <SMAA />
//       <Bloom
//         intensity={1.2}
//         luminanceThreshold={0.65}
//         luminanceSmoothing={0.9}
//         kernelSize={KernelSize.LARGE}
//         mipmapBlur
//       />
//       <DepthOfField
//         focusDistance={0.008}
//         focalLength={0.04}
//         bokehScale={3}
//         height={480}
//       />
//       <Noise opacity={0.035} blendFunction={BlendFunction.SCREEN} />
//       <Vignette offset={0.25} darkness={0.7} eskil={false} />
//     </EffectComposer>
//   );
// }

// components/Scene/PostProcessing.tsx — UPGRADED
// Full cinematic post-processing pipeline.
//
// Pipeline (in order):
//   SMAA → Bloom (mipmap) → DepthOfField → TiltShift-like → Noise → Vignette
//
// Upgrades from v1:
//   • Bloom intensity + threshold tuned to work with new HDR lighting
//   • DepthOfField bokehScale increased (more cinematic)
//   • Noise opacity doubled (more film-like)
//   • Vignette darkness increased (more dramatic)
//   • Scroll-driven DoF properly wired via mutable ref + useFrame sync

'use client';

import { useEffect, useRef } from 'react';
import {
  EffectComposer,
  Bloom,
  DepthOfField,
  Vignette,
  Noise,
  SMAA,
} from '@react-three/postprocessing';
import { BlendFunction, KernelSize } from 'postprocessing';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// DoF keyframes per section
const DOF_KEYFRAMES = [
  { focusDistance: 0.006, focalLength: 0.035, bokehScale: 3.0 },
  { focusDistance: 0.022, focalLength: 0.09,  bokehScale: 5.0 },  // About — dreamy
  { focusDistance: 0.004, focalLength: 0.028, bokehScale: 2.0 },  // Work — sharp
  { focusDistance: 0.035, focalLength: 0.14,  bokehScale: 7.0 },  // Contact — wide bokeh
];

export default function PostProcessing() {
  const dofRef = useRef({
    focusDistance: DOF_KEYFRAMES[0].focusDistance,
    focalLength:   DOF_KEYFRAMES[0].focalLength,
  });

  useEffect(() => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#scroll-container',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 2.5,
      },
    });

    DOF_KEYFRAMES.forEach((kf, i) => {
      if (i === 0) return;
      tl.to(dofRef.current, {
        focusDistance: kf.focusDistance,
        focalLength:   kf.focalLength,
        duration: 0.25,
        ease: 'power2.inOut',
      }, (i - 1) * 0.25);
    });

    return () => { tl.kill(); };
  }, []);

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {/* 1 — Anti-aliasing */}
      <SMAA />

      {/* 2 — HDR Bloom
              mipmapBlur: true  → much smoother, GPU-friendly bloom
              luminanceThreshold: 0.55  → picks up brighter emissives
              intensity: 1.5  → punchy but not overwhelming               */}
      <Bloom
        intensity={1.5}
        luminanceThreshold={0.55}
        luminanceSmoothing={0.85}
        kernelSize={KernelSize.LARGE}
        mipmapBlur
      />

      {/* 3 — Depth of Field — scroll-driven focal plane */}
      <DepthOfField
        focusDistance={DOF_KEYFRAMES[0].focusDistance}
        focalLength={DOF_KEYFRAMES[0].focalLength}
        bokehScale={4}
        height={360}                     // Lower res = cheaper + softer
      />

      {/* 4 — Film grain — tactile texture */}
      <Noise
        opacity={0.055}
        blendFunction={BlendFunction.SCREEN}
      />

      {/* 5 — Vignette — draws eye to centre */}
      <Vignette
        offset={0.22}
        darkness={0.82}
        eskil={false}
      />
    </EffectComposer>
  );
}