// components/Scene/DistortionObject.tsx
// The hero crystal — a high-poly icosahedron with:
//   • Simplex 3D noise vertex displacement (breathing, organic surface)
//   • Fresnel rim glow (bright silhouette, darker interior)
//   • Hover reaction (increased distortion + pulse via GSAP uHover tween)
//   • Section-aware color morphing (hue shifts per section)
//   • Orbiting torus ring (single PBR material — cheap, dramatic)
//
// Performance:
//   IcosahedronGeometry(1.8, 5) = ~5000 vertices — high enough for smooth
//   displacement, low enough to stay fast on mobile.
//   The ShaderMaterial bypasses PBR lighting entirely (no shadow lookups),
//   so its draw cost is just vertex transform + fragment.

'use client';

import { useRef, useMemo, useEffect, useCallback, MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

import { DISTORTION_VERTEX, DISTORTION_FRAGMENT } from '@/lib/shaders';
import { COLORS, SECTIONS } from '@/lib/constants';
import type { MouseState } from '@/hooks/useMouseParallax';

gsap.registerPlugin(ScrollTrigger);

// Section colour pairs [colorA (rim), colorB (emissive core)]
const SECTION_COLORS: [number, number][] = [
  [COLORS.cyan,   COLORS.teal],    // Hero   — cool cyan
  [COLORS.plasma, 0x6b21a8],       // About  — plasma purple
  [COLORS.gold,   0x7a4500],       // Work   — gold
  [COLORS.aurora, 0x005030],       // Contact — aurora green
];

interface DistortionObjectProps {
  mouseRef: MutableRefObject<MouseState>;
}

export default function DistortionObject({ mouseRef }: DistortionObjectProps) {
  const meshRef  = useRef<THREE.Mesh>(null!);
  const ringRef  = useRef<THREE.Mesh>(null!);
  const ring2Ref = useRef<THREE.Mesh>(null!);
  const groupRef = useRef<THREE.Group>(null!);

  // ─── Build custom ShaderMaterial ──────────────────────────────────────────
  // useMemo ensures it's created once and reused across renders
  const material = useMemo(() => {
    const toVec3 = (hex: number) => {
      const r = ((hex >> 16) & 255) / 255;
      const g = ((hex >> 8)  & 255) / 255;
      const b = ( hex        & 255) / 255;
      return new THREE.Vector3(r, g, b);
    };

    return new THREE.ShaderMaterial({
      vertexShader:   DISTORTION_VERTEX,
      fragmentShader: DISTORTION_FRAGMENT,
      uniforms: {
        uTime:      { value: 0 },
        uAmplitude: { value: 0.18 },
        uFrequency: { value: 1.6 },
        uHover:     { value: 0 },
        uColorA:    { value: toVec3(COLORS.cyan) },
        uColorB:    { value: toVec3(COLORS.teal) },
      },
      transparent: true,
      side: THREE.FrontSide,
      depthWrite: false,   // Transparent — skip depth write to avoid Z-sorting
    });
  }, []);

  // High-poly geometry for smooth noise displacement
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1.8, 5), []);

  // ─── Scroll-driven color morphing ─────────────────────────────────────────
  useEffect(() => {
    const toVec3 = (hex: number) => ({
      r: ((hex >> 16) & 255) / 255,
      g: ((hex >> 8)  & 255) / 255,
      b: ( hex        & 255) / 255,
    });

    const state = {
      aR: toVec3(SECTION_COLORS[0][0]).r, aG: toVec3(SECTION_COLORS[0][0]).g, aB: toVec3(SECTION_COLORS[0][0]).b,
      bR: toVec3(SECTION_COLORS[0][1]).r, bG: toVec3(SECTION_COLORS[0][1]).g, bB: toVec3(SECTION_COLORS[0][1]).b,
    };

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#scroll-container',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 2,
      },
    });

    SECTION_COLORS.forEach(([a, b], i) => {
      if (i === 0) return;
      const ca = toVec3(a);
      const cb = toVec3(b);
      const dur = 0.25;
      tl.to(state, {
        aR: ca.r, aG: ca.g, aB: ca.b,
        bR: cb.r, bG: cb.g, bB: cb.b,
        duration: dur,
        ease: 'power2.inOut',
        onUpdate: () => {
          material.uniforms.uColorA.value.set(state.aR, state.aG, state.aB);
          material.uniforms.uColorB.value.set(state.bR, state.bG, state.bB);
        },
      }, (i - 1) * dur);
    });

    return () => { tl.kill(); };
  }, [material]);

  // ─── Hover handlers ───────────────────────────────────────────────────────
  const onPointerEnter = useCallback((e: any) => {
    e.stopPropagation();
    document.body.classList.add('cursor-hover');
    gsap.to(material.uniforms.uHover, { value: 1, duration: 0.6, ease: 'power2.out' });
    gsap.to(material.uniforms.uAmplitude, { value: 0.32, duration: 0.8, ease: 'expo.out' });
    gsap.to(ringRef.current!.scale, { x: 1.25, y: 1.25, z: 1.25, duration: 0.5, ease: 'back.out(1.7)' });
  }, [material]);

  const onPointerLeave = useCallback((e: any) => {
    e.stopPropagation();
    document.body.classList.remove('cursor-hover');
    gsap.to(material.uniforms.uHover, { value: 0, duration: 0.8, ease: 'expo.out' });
    gsap.to(material.uniforms.uAmplitude, { value: 0.18, duration: 1.2, ease: 'expo.out' });
    gsap.to(ringRef.current!.scale, { x: 1, y: 1, z: 1, duration: 0.6, ease: 'expo.out' });
  }, [material]);

  // ─── Per-frame animation ──────────────────────────────────────────────────
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Update time uniform (drives noise animation + pulse)
    material.uniforms.uTime.value = t;

    if (!groupRef.current) return;

    // Slow group rotation — the whole assembly orbits
    groupRef.current.rotation.y = t * 0.12;
    groupRef.current.rotation.x = Math.sin(t * 0.08) * 0.08;

    // Float up and down
    groupRef.current.position.y = Math.sin(t * 0.5) * 0.35;

    // Mouse parallax — the hero object tracks mouse more than others
    const { x: mx, y: my } = mouseRef.current;
    groupRef.current.position.x = mx * 1.2;
    groupRef.current.position.z = my * 0.6;

    // Orbit rings spin at different speeds
    if (ringRef.current) {
      ringRef.current.rotation.x = t * 0.4;
      ringRef.current.rotation.z = t * 0.25;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = t * 0.3;
      ring2Ref.current.rotation.z = -t * 0.18;
    }
  });

  // ─── Ring materials (PBR — cheap, reflective) ─────────────────────────────
  const ringMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: COLORS.cyan,
    emissive: COLORS.teal,
    emissiveIntensity: 0.6,
    roughness: 0.1,
    metalness: 0.95,
    transparent: true,
    opacity: 0.7,
  }), []);

  const ringMat2 = useMemo(() => new THREE.MeshStandardMaterial({
    color: COLORS.plasma,
    emissive: 0x6b21a8,
    emissiveIntensity: 0.5,
    roughness: 0.15,
    metalness: 0.9,
    transparent: true,
    opacity: 0.5,
  }), []);

  // Cleanup on unmount
  useEffect(() => () => {
    material.dispose();
    geometry.dispose();
    ringMat.dispose();
    ringMat2.dispose();
  }, [material, geometry, ringMat, ringMat2]);

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Hero crystal mesh */}
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={material}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        castShadow
      />

      {/* Orbiting ring 1 — wide, thin */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.2, 0.3, 0]}>
        <torusGeometry args={[2.6, 0.025, 8, 120]} />
        <primitive object={ringMat} attach="material" />
      </mesh>

      {/* Orbiting ring 2 — narrower, different axis */}
      <mesh ref={ring2Ref} rotation={[0.4, Math.PI / 4, 0.6]}>
        <torusGeometry args={[3.1, 0.018, 8, 120]} />
        <primitive object={ringMat2} attach="material" />
      </mesh>
    </group>
  );
}