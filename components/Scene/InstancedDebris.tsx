// components/Scene/InstancedDebris.tsx
// 50 background geometric fragments using THREE.InstancedMesh.
// Performance: 50 objects = 2 draw calls (one per geometry, not 50 separate meshes)
//
// Each instance:
//   • Unique position on a sphere shell (radius 12–28)
//   • Unique rotation speeds (X, Y, Z axes)
//   • Unique float phase + amplitude
//   • Unique scale (0.08 – 0.35, very small)
//
// Update strategy: We maintain JS-side rotation state per instance and call
// setMatrixAt every frame. Matrix upload is a single buffer copy — fast.
//
// Split into two InstancedMeshes:
//   ICO_COUNT icosahedra + OCT_COUNT octahedra
//   Both share the same MeshStandardMaterial (merged into one draw call per geo)

'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { COLORS } from '@/lib/constants';

const ICO_COUNT = 30;
const OCT_COUNT = 20;
const TOTAL     = ICO_COUNT + OCT_COUNT;

interface DebrisInstance {
  position:  THREE.Vector3;
  rotSpeed:  THREE.Vector3;       // Radians per second per axis
  rot:       THREE.Euler;         // Current rotation state
  scale:     number;
  floatAmp:  number;              // Vertical float amplitude
  floatFreq: number;              // Float frequency
  floatPhase: number;
}

export default function InstancedDebris() {
  const icoMeshRef = useRef<THREE.InstancedMesh>(null!);
  const octMeshRef = useRef<THREE.InstancedMesh>(null!);

  // Scratch Object3D — reused every frame to build matrices
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // ─── Generate instance data once ─────────────────────────────────────────
  const icoData = useMemo<DebrisInstance[]>(() => {
    const arr: DebrisInstance[] = [];
    for (let i = 0; i < ICO_COUNT; i++) {
      // Fibonacci sphere for even distribution
      const phi   = Math.acos(1 - 2 * (i + 0.5) / ICO_COUNT);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r     = 12 + Math.random() * 16;   // Shell radius 12–28

      arr.push({
        position: new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * r,
          (Math.cos(phi) * r * 0.5) - 2,
          Math.sin(phi) * Math.sin(theta) * r
        ),
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 0.8,
          (Math.random() - 0.5) * 1.2,
          (Math.random() - 0.5) * 0.6,
        ),
        rot:       new THREE.Euler(
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2,
        ),
        scale:     0.06 + Math.random() * 0.28,
        floatAmp:  0.2 + Math.random() * 0.6,
        floatFreq: 0.3 + Math.random() * 0.8,
        floatPhase: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }, []);

  const octData = useMemo<DebrisInstance[]>(() => {
    const arr: DebrisInstance[] = [];
    for (let i = 0; i < OCT_COUNT; i++) {
      const phi   = Math.acos(1 - 2 * (i + 0.5) / OCT_COUNT);
      const theta = Math.PI * (1 + Math.sqrt(5)) * (i + ICO_COUNT);
      const r     = 14 + Math.random() * 14;

      arr.push({
        position: new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * r,
          (Math.cos(phi) * r * 0.5) + 1,
          Math.sin(phi) * Math.sin(theta) * r
        ),
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 0.6,
          (Math.random() - 0.5) * 1.0,
          (Math.random() - 0.5) * 0.9,
        ),
        rot:       new THREE.Euler(
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2,
        ),
        scale:     0.08 + Math.random() * 0.22,
        floatAmp:  0.15 + Math.random() * 0.5,
        floatFreq: 0.25 + Math.random() * 0.7,
        floatPhase: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }, []);

  // ─── Shared material — dark metallic, very low emissive ──────────────────
  const material = useMemo(() => new THREE.MeshStandardMaterial({
    color:            0x0a1828,
    emissive:         COLORS.cyan,
    emissiveIntensity: 0.08,
    roughness:        0.3,
    metalness:        0.95,
  }), []);

  // ─── Per-frame matrix update ───────────────────────────────────────────────
  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    // Icosahedra
    if (icoMeshRef.current) {
      for (let i = 0; i < ICO_COUNT; i++) {
        const d = icoData[i];

        // Advance rotation
        d.rot.x += d.rotSpeed.x * delta;
        d.rot.y += d.rotSpeed.y * delta;
        d.rot.z += d.rotSpeed.z * delta;

        // Float
        const floatY = Math.sin(t * d.floatFreq + d.floatPhase) * d.floatAmp;

        dummy.position.set(d.position.x, d.position.y + floatY, d.position.z);
        dummy.rotation.set(d.rot.x, d.rot.y, d.rot.z);
        dummy.scale.setScalar(d.scale);
        dummy.updateMatrix();
        icoMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      icoMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Octahedra
    if (octMeshRef.current) {
      for (let i = 0; i < OCT_COUNT; i++) {
        const d = octData[i];

        d.rot.x += d.rotSpeed.x * delta;
        d.rot.y += d.rotSpeed.y * delta;
        d.rot.z += d.rotSpeed.z * delta;

        const floatY = Math.sin(t * d.floatFreq + d.floatPhase) * d.floatAmp;

        dummy.position.set(d.position.x, d.position.y + floatY, d.position.z);
        dummy.rotation.set(d.rot.x, d.rot.y, d.rot.z);
        dummy.scale.setScalar(d.scale);
        dummy.updateMatrix();
        octMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      octMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  // Cleanup
  useEffect(() => () => material.dispose(), [material]);

  return (
    <group>
      {/* Icosahedra instances */}
      <instancedMesh
        ref={icoMeshRef}
        args={[undefined, undefined, ICO_COUNT]}
        material={material}
        castShadow={false}    // Background debris doesn't need shadows
        receiveShadow={false}
      >
        <icosahedronGeometry args={[1, 0]} />
      </instancedMesh>

      {/* Octahedra instances */}
      <instancedMesh
        ref={octMeshRef}
        args={[undefined, undefined, OCT_COUNT]}
        material={material}
        castShadow={false}
        receiveShadow={false}
      >
        <octahedronGeometry args={[1, 0]} />
      </instancedMesh>
    </group>
  );
}