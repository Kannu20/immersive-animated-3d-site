// components/Scene/GPUParticles.tsx
// Two-layer GPU particle system, both rendered with custom ShaderMaterial.
//
// LAYER 1 — Nebula (400 particles)
//   Large, soft, slow-drifting colored clouds
//   Distributed in a flattened galaxy-disk formation
//   Colors: cyan, plasma, aurora, teal (our palette)
//
// LAYER 2 — Stars (1800 particles)  
//   Tiny, bright, almost-static with subtle twinkle
//   Distributed in a large sphere around the scene
//   Colors: white + dim palette hues
//
// Both layers share the same PARTICLE_VERTEX / PARTICLE_FRAGMENT shaders,
// distinguished by the `aType` attribute (0 = nebula, 1 = star).
//
// Why custom shader over PointsMaterial?
//   - Circular discs (hardware points are square — we `discard` corners)
//   - Per-particle twinkle (phase-offset sine in vertex)
//   - Per-particle drift (unique velocity vector)
//   - Scroll parallax integration
//   - Full creative control over the glow shape

'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

import { PARTICLE_VERTEX, PARTICLE_FRAGMENT } from '@/lib/shaders';
import { COLORS, PERF } from '@/lib/constants';

gsap.registerPlugin(ScrollTrigger);

// ─── Config ───────────────────────────────────────────────────────────────────
const NEBULA_COUNT = 400;
const STAR_COUNT   = 1800;
const TOTAL        = NEBULA_COUNT + STAR_COUNT;

// Nebula particle colours (bright enough for bloom pickup)
const NEBULA_PALETTE = [
  new THREE.Color(COLORS.cyan).multiplyScalar(1.8),
  new THREE.Color(COLORS.teal).multiplyScalar(1.4),
  new THREE.Color(COLORS.aurora).multiplyScalar(1.6),
  new THREE.Color(COLORS.plasma).multiplyScalar(1.3),
  new THREE.Color(0x003060).multiplyScalar(2.0),
];

export default function GPUParticles() {
  const pointsRef = useRef<THREE.Points>(null!);
  const scrollState = useRef({ progress: 0 });

  // ─── Generate all particle attributes once ───────────────────────────────
  const {
    positions, colors, sizes, phases, types, velocities,
  } = useMemo(() => {
    const positions  = new Float32Array(TOTAL * 3);
    const colors     = new Float32Array(TOTAL * 3);
    const sizes      = new Float32Array(TOTAL);
    const phases     = new Float32Array(TOTAL);
    const types      = new Float32Array(TOTAL);
    const velocities = new Float32Array(TOTAL * 3);

    // Helper: random in range
    const rng = (min: number, max: number) => Math.random() * (max - min) + min;

    // ─── Nebula particles ───────────────────────────────────────────────
    for (let i = 0; i < NEBULA_COUNT; i++) {
      const idx = i * 3;

      // Galaxy-disk distribution: concentrated towards centre, thin in Y
      const radius = Math.pow(Math.random(), 0.6) * 50;
      const angle  = Math.random() * Math.PI * 2;
      const spread = rng(-0.15, 0.15);        // Spiral arm spread

      positions[idx + 0] = Math.cos(angle + spread) * radius;
      positions[idx + 1] = rng(-8, 8) * (1 - radius / 60); // Flatten at edges
      positions[idx + 2] = Math.sin(angle + spread) * radius;

      const col = NEBULA_PALETTE[Math.floor(Math.random() * NEBULA_PALETTE.length)];
      colors[idx + 0] = col.r;
      colors[idx + 1] = col.g;
      colors[idx + 2] = col.b;

      sizes[i]      = rng(1.5, 5.0);          // Large blobs
      phases[i]     = Math.random() * Math.PI * 2;
      types[i]      = 0;                       // Nebula type

      // Very slow random drift
      velocities[idx + 0] = rng(-0.4, 0.4);
      velocities[idx + 1] = rng(-0.1, 0.1);
      velocities[idx + 2] = rng(-0.4, 0.4);
    }

    // ─── Star particles ─────────────────────────────────────────────────
    for (let i = 0; i < STAR_COUNT; i++) {
      const ii  = NEBULA_COUNT + i;
      const idx = ii * 3;

      // Sphere distribution — fibonacci lattice for even spread
      const phi   = Math.acos(1 - 2 * (i + 0.5) / STAR_COUNT);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r     = rng(20, 80);

      positions[idx + 0] = Math.sin(phi) * Math.cos(theta) * r;
      positions[idx + 1] = Math.cos(phi) * r * 0.6;   // Slightly flattened
      positions[idx + 2] = Math.sin(phi) * Math.sin(theta) * r;

      // Mostly white/silver, occasional colour tint
      const tint = Math.random();
      if (tint < 0.08) {
        // Rare vivid-colour star
        const col = NEBULA_PALETTE[Math.floor(Math.random() * NEBULA_PALETTE.length)];
        colors[idx + 0] = Math.min(col.r * 2.5, 1);
        colors[idx + 1] = Math.min(col.g * 2.5, 1);
        colors[idx + 2] = Math.min(col.b * 2.5, 1);
      } else if (tint < 0.25) {
        // Warm-white
        colors[idx + 0] = 0.9; colors[idx + 1] = 0.92; colors[idx + 2] = 1.0;
      } else {
        // Cool-white
        colors[idx + 0] = 0.75; colors[idx + 1] = 0.8; colors[idx + 2] = 0.95;
      }

      sizes[ii]     = rng(0.3, 1.2);          // Tiny points
      phases[ii]    = Math.random() * Math.PI * 2;
      types[ii]     = 1;                       // Star type

      // Nearly static — micro-drift only
      velocities[idx + 0] = rng(-0.05, 0.05);
      velocities[idx + 1] = rng(-0.02, 0.02);
      velocities[idx + 2] = rng(-0.05, 0.05);
    }

    return { positions, colors, sizes, phases, types, velocities };
  }, []);

  // ─── Build ShaderMaterial ────────────────────────────────────────────────
  const material = useMemo(() => new THREE.ShaderMaterial({
    vertexShader:   PARTICLE_VERTEX,
    fragmentShader: PARTICLE_FRAGMENT,
    uniforms: {
      uTime:       { value: 0 },
      uPixelRatio: { value: PERF.pixelRatio },
      uScroll:     { value: 0 },
    },
    vertexColors: true,
    transparent:  true,
    depthWrite:   false,
    blending:     THREE.AdditiveBlending,
  }), []);

  // ─── Scroll progress for parallax ────────────────────────────────────────
  useEffect(() => {
    ScrollTrigger.create({
      trigger: '#scroll-container',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        scrollState.current.progress = self.progress;
      },
    });
  }, []);

  // ─── Per-frame ────────────────────────────────────────────────────────────
  useFrame(({ clock }) => {
    material.uniforms.uTime.value   = clock.getElapsedTime();
    material.uniforms.uScroll.value = scrollState.current.progress;

    // Very slow whole-field rotation for a living starfield
    if (pointsRef.current) {
      pointsRef.current.rotation.y = clock.getElapsedTime() * 0.006;
    }
  });

  // ─── Cleanup ──────────────────────────────────────────────────────────────
  useEffect(() => () => material.dispose(), [material]);

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color"    args={[colors, 3]} />
        <bufferAttribute attach="attributes-aSize"    args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aPhase"   args={[phases, 1]} />
        <bufferAttribute attach="attributes-aType"    args={[types, 1]} />
        <bufferAttribute attach="attributes-aVelocity" args={[velocities, 3]} />
      </bufferGeometry>
      <primitive object={material} attach="material" />
    </points>
  );
}