// // components/Scene/Environment.tsx
// // Builds the world environment:
// //   • Fog — exponential depth fog (gives misty, deep-space feel)
// //   • Grid — subtle ground plane grid
// //   • Particles — 2000 star/dust particles floating in 3D space
// //   • Ground plane — receives shadows
// //
// // The fog density animates with scroll (see Lights.tsx pattern),
// // controlled via a GSAP ScrollTrigger timeline.

// 'use client';

// import { useRef, useMemo, useEffect } from 'react';
// import { useFrame, useThree } from '@react-three/fiber';
// import { Grid } from '@react-three/drei';
// import * as THREE from 'three';
// import gsap from 'gsap';
// import ScrollTrigger from 'gsap/ScrollTrigger';

// import { COLORS, GRID, SECTIONS } from '@/lib/constants';

// gsap.registerPlugin(ScrollTrigger);

// // ─── Particle Field ─────────────────────────────────────────────────────────
// // 2000 points scattered in a 100-unit cube, slowly drifting.
// function Particles({ count = 2000 }: { count?: number }) {
//   const meshRef = useRef<THREE.Points>(null!);

//   // Generate positions once (useMemo — not recreated on re-renders)
//   const { positions, colors, sizes } = useMemo(() => {
//     const positions = new Float32Array(count * 3);
//     const colors    = new Float32Array(count * 3);
//     const sizes     = new Float32Array(count);

//     const colorOptions = [
//       new THREE.Color(COLORS.cyan),
//       new THREE.Color(COLORS.teal),
//       new THREE.Color(COLORS.aurora),
//       new THREE.Color(COLORS.plasma),
//       new THREE.Color(0xffffff),
//     ];

//     for (let i = 0; i < count; i++) {
//       // Random position in a 100³ cube, centered
//       positions[i * 3 + 0] = (Math.random() - 0.5) * 100;
//       positions[i * 3 + 1] = (Math.random() - 0.5) * 60;
//       positions[i * 3 + 2] = (Math.random() - 0.5) * 100;

//       // Mostly white/dim particles with some colored ones
//       const c = Math.random() < 0.15
//         ? colorOptions[Math.floor(Math.random() * colorOptions.length)]
//         : new THREE.Color(0.4, 0.5, 0.7);

//       colors[i * 3 + 0] = c.r;
//       colors[i * 3 + 1] = c.g;
//       colors[i * 3 + 2] = c.b;

//       sizes[i] = Math.random() * 2 + 0.5;
//     }

//     return { positions, colors, sizes };
//   }, [count]);

//   // Animate particle field — very slow drift for parallax depth
//   useFrame(({ clock }) => {
//     if (!meshRef.current) return;
//     const t = clock.getElapsedTime();
//     meshRef.current.rotation.y = t * 0.008;
//     meshRef.current.rotation.x = t * 0.003;
//   });

//   return (
//     <points ref={meshRef}>
//       <bufferGeometry>
//         <bufferAttribute
//           attach="attributes-position"
//           args={[positions, 3]}
//         />
//         <bufferAttribute
//           attach="attributes-color"
//           args={[colors, 3]}
//         />
//         <bufferAttribute
//           attach="attributes-size"
//           args={[sizes, 1]}
//         />
//       </bufferGeometry>
//       <pointsMaterial
//         size={0.08}
//         vertexColors
//         transparent
//         opacity={0.7}
//         sizeAttenuation
//         depthWrite={false}        // Particles don't write to depth buffer
//         blending={THREE.AdditiveBlending}  // Additive — bright on dark bg
//       />
//     </points>
//   );
// }

// // ─── Fog Controller ────────────────────────────────────────────────────────
// // Mutates scene.fog based on scroll. Exponential fog creates natural depth.
// function FogController() {
//   const { scene } = useThree();

//   useEffect(() => {
//     // Initialize fog
//     scene.fog = new THREE.FogExp2(COLORS.fog, SECTIONS[0].fogDensity);

//     const fogState = { density: SECTIONS[0].fogDensity };

//     const tl = gsap.timeline({
//       scrollTrigger: {
//         trigger: '#scroll-container',
//         start: 'top top',
//         end: 'bottom bottom',
//         scrub: 2,
//       },
//     });

//     SECTIONS.forEach((section, i) => {
//       if (i === 0) return;
//       const prev = SECTIONS[i - 1];
//       tl.to(fogState, {
//         density: section.fogDensity,
//         duration: section.scrollRange[1] - section.scrollRange[0],
//         ease: 'none',
//         onUpdate: () => {
//           if (scene.fog instanceof THREE.FogExp2) {
//             scene.fog.density = fogState.density;
//           }
//         },
//       }, (i - 1) * (section.scrollRange[1] - section.scrollRange[0]));
//     });

//     return () => {
//       tl.kill();
//       scene.fog = null;
//     };
//   }, [scene]);

//   return null;
// }

// // ─── Ground Plane ───────────────────────────────────────────────────────────
// function Ground() {
//   return (
//     <mesh
//       rotation={[-Math.PI / 2, 0, 0]}
//       position={[0, GRID.positionY, 0]}
//       receiveShadow
//     >
//       <planeGeometry args={[200, 200]} />
//       <meshStandardMaterial
//         color={COLORS.deep}
//         roughness={0.9}
//         metalness={0.1}
//         transparent
//         opacity={0.8}
//       />
//     </mesh>
//   );
// }

// // ─── Main Environment ────────────────────────────────────────────────────────
// export default function Environment() {
//   return (
//     <>
//       <FogController />
//       <Particles count={2500} />
//       <Ground />

//       {/* Subtle grid helper — gives depth and spatial reference */}
//       <Grid
//         position={[0, GRID.positionY + 0.01, 0]}
//         args={[GRID.size, GRID.divisions]}
//         cellColor={`#${GRID.color2.toString(16).padStart(6, '0')}`}
//         sectionColor={`#${GRID.color1.toString(16).padStart(6, '0')}`}
//         sectionSize={10}
//         cellSize={2}
//         fadeDistance={60}
//         fadeStrength={2}
//         infiniteGrid
//       />
//     </>
//   );
// }


// components/Scene/Environment.tsx — UPGRADED
// Scene environment: fog controller + ground plane + grid.
// Particles removed — replaced by GPUParticles.tsx which renders both
// layers (nebula + stars) with custom shaders.

'use client';

import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { Grid } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import { COLORS, GRID, SECTIONS } from '@/lib/constants';

gsap.registerPlugin(ScrollTrigger);

function FogController() {
  const { scene } = useThree();

  useEffect(() => {
    scene.fog = new THREE.FogExp2(COLORS.fog, SECTIONS[0].fogDensity);

    const fogState = { density: SECTIONS[0].fogDensity };

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#scroll-container',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 2,
      },
    });

    SECTIONS.forEach((section, i) => {
      if (i === 0) return;
      tl.to(fogState, {
        density: section.fogDensity,
        duration: section.scrollRange[1] - section.scrollRange[0],
        ease: 'none',
        onUpdate: () => {
          if (scene.fog instanceof THREE.FogExp2) scene.fog.density = fogState.density;
        },
      }, (i - 1) * (section.scrollRange[1] - section.scrollRange[0]));
    });

    return () => { tl.kill(); scene.fog = null; };
  }, [scene]);

  return null;
}

export default function Environment() {
  return (
    <>
      <FogController />

      {/* Ground — receives shadow from hero objects */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GRID.positionY, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial
          color={COLORS.deep}
          roughness={0.95}
          metalness={0.05}
          transparent
          opacity={0.85}
        />
      </mesh>

      {/* Grid — infinite, fades at distance */}
      <Grid
        position={[0, GRID.positionY + 0.02, 0]}
        args={[GRID.size, GRID.divisions]}
        cellColor={`#${GRID.color2.toString(16).padStart(6, '0')}`}
        sectionColor={`#${GRID.color1.toString(16).padStart(6, '0')}`}
        sectionSize={10}
        cellSize={2}
        fadeDistance={55}
        fadeStrength={2.5}
        infiniteGrid
      />
    </>
  );
}