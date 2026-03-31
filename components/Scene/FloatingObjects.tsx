// // components/Scene/FloatingObjects.tsx
// // Interactive 3D objects floating in the scene.
// //
// // Each object:
// //  • Floats with sine-wave vertical oscillation (unique phase per object)
// //  • Rotates slowly at its own speed
// //  • Responds to hover — grows and brightens
// //  • Responds to mouse parallax — slight position offset
// //  • Casts and receives shadows
// //
// // Performance note: We use a single useFrame loop at the parent level
// // instead of per-object useFrame — this reduces overhead significantly.

// 'use client';

// import { useRef, useState, useCallback, MutableRefObject, useMemo } from 'react';
// import { useFrame } from '@react-three/fiber';
// import { MeshDistortMaterial, Float } from '@react-three/drei';
// import * as THREE from 'three';
// import gsap from 'gsap';

// import { FLOATING_OBJECTS, FloatingObjectConfig } from '@/lib/constants';
// import type { MouseState } from '@/hooks/useMouseParallax';

// // ─── Geometry Factory ────────────────────────────────────────────────────────
// // Returns the appropriate Three.js geometry based on config type.
// function createGeometry(type: FloatingObjectConfig['geometry']) {
//   switch (type) {
//     case 'icosahedron':  return new THREE.IcosahedronGeometry(1, 1);
//     case 'octahedron':   return new THREE.OctahedronGeometry(1, 0);
//     case 'torus':        return new THREE.TorusGeometry(1, 0.35, 16, 100);
//     case 'torusKnot':    return new THREE.TorusKnotGeometry(0.7, 0.25, 100, 16);
//     case 'dodecahedron': return new THREE.DodecahedronGeometry(1, 0);
//     default:             return new THREE.IcosahedronGeometry(1, 0);
//   }
// }

// // ─── Single Floating Object ───────────────────────────────────────────────
// interface FloatingObjectProps {
//   config: FloatingObjectConfig;
//   index: number;
//   mouseRef: MutableRefObject<MouseState>;
// }

// function FloatingObject({ config, index, mouseRef }: FloatingObjectProps) {
//   const meshRef   = useRef<THREE.Mesh>(null!);
//   const [hovered, setHovered] = useState(false);

//   // Per-object unique phase for sine oscillation
//   const phase = useMemo(() => index * (Math.PI * 2 / FLOATING_OBJECTS.length), [index]);

//   // ─── Hover Handlers ─────────────────────────────────────────────────────
//   const onPointerEnter = useCallback((e: any) => {
//     e.stopPropagation();
//     setHovered(true);
//     document.body.classList.add('cursor-hover');

//     // GSAP scale-up animation on hover
//     gsap.to(meshRef.current.scale, {
//       x: config.scale * 1.25,
//       y: config.scale * 1.25,
//       z: config.scale * 1.25,
//       duration: 0.5,
//       ease: 'back.out(1.7)',
//     });

//     // Brighten emissive on hover
//     gsap.to((meshRef.current.material as THREE.MeshStandardMaterial), {
//       emissiveIntensity: 1.5,
//       duration: 0.4,
//       ease: 'power2.out',
//     });
//   }, [config.scale]);

//   const onPointerLeave = useCallback((e: any) => {
//     e.stopPropagation();
//     setHovered(false);
//     document.body.classList.remove('cursor-hover');

//     // Return to normal scale
//     gsap.to(meshRef.current.scale, {
//       x: config.scale,
//       y: config.scale,
//       z: config.scale,
//       duration: 0.6,
//       ease: 'expo.out',
//     });

//     gsap.to((meshRef.current.material as THREE.MeshStandardMaterial), {
//       emissiveIntensity: 0.4,
//       duration: 0.4,
//       ease: 'power2.out',
//     });
//   }, [config.scale]);

//   // ─── Per-frame animation ─────────────────────────────────────────────────
//   useFrame(({ clock }) => {
//     if (!meshRef.current) return;
//     const t = clock.getElapsedTime();

//     // Floating oscillation — unique frequency and phase per object
//     const floatY = Math.sin(t * 0.6 + phase) * config.amplitude;
//     meshRef.current.position.y = config.position[1] + floatY;

//     // Rotation
//     meshRef.current.rotation.x += config.speed * 0.005;
//     meshRef.current.rotation.y += config.speed * 0.008;
//     meshRef.current.rotation.z += config.speed * 0.003;

//     // Mouse-driven subtle position shift (parallax depth illusion)
//     const { x: mx, y: my } = mouseRef.current;
//     meshRef.current.position.x = config.position[0] + mx * (1 + index * 0.2);
//     meshRef.current.position.z = config.position[2] + my * (0.5 + index * 0.1);
//   });

//   // Cache geometry
//   const geometry = useMemo(() => createGeometry(config.geometry), [config.geometry]);

//   return (
//     <mesh
//       ref={meshRef}
//       position={config.position}
//       scale={config.scale}
//       castShadow
//       receiveShadow
//       onPointerEnter={onPointerEnter}
//       onPointerLeave={onPointerLeave}
//     >
//       <primitive object={geometry} attach="geometry" />
//       <meshStandardMaterial
//         color={config.color}
//         emissive={config.emissive}
//         emissiveIntensity={0.4}
//         roughness={0.15}
//         metalness={0.9}
//         envMapIntensity={1.0}
//         wireframe={hovered}   // Wireframe on hover for extra flair
//       />
//     </mesh>
//   );
// }

// // ─── Floating Objects Container ───────────────────────────────────────────
// interface FloatingObjectsProps {
//   mouseRef: MutableRefObject<MouseState>;
// }

// export default function FloatingObjects({ mouseRef }: FloatingObjectsProps) {
//   return (
//     <group>
//       {FLOATING_OBJECTS.map((config, i) => (
//         <FloatingObject
//           key={config.geometry + i}
//           config={config}
//           index={i}
//           mouseRef={mouseRef}
//         />
//       ))}
//     </group>
//   );
// }

// components/Scene/FloatingObjects.tsx — UPGRADED
// Secondary floating objects (NOT the hero crystal — that's DistortionObject).
// These use a custom fresnel shader material for a consistent glowing-crystal look,
// but are simpler than the hero (no noise displacement — better perf).
//
// Changes from v1:
//   • Custom fresnel ShaderMaterial (replaces basic MeshStandardMaterial)
//   • Wireframe removed on hover → replaced with emissive pulse + scale spring
//   • Mouse parallax depth varied per-object for stronger 3D layering
//   • Reduced to 5 objects (hero object moved to DistortionObject)
//   • All geometry cached at module level (shared buffer geometry)

'use client';

import { useRef, useMemo, useCallback, useEffect, MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';

import { COLORS, FLOATING_OBJECTS, FloatingObjectConfig } from '@/lib/constants';
import type { MouseState } from '@/hooks/useMouseParallax';

// ─── Simple Fresnel ShaderMaterial factory ───────────────────────────────────
// This is a lightweight alternative to the full distortion shader —
// no noise displacement, just the rim glow effect.
const FRESNEL_VERT = /* glsl */`
  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vNormal   = normalize(normalMatrix * normal);
    vec4 wp   = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRESNEL_FRAG = /* glsl */`
  uniform vec3  uColor;
  uniform vec3  uEmissive;
  uniform float uEmissiveIntensity;
  uniform float uFresnelPower;

  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3  vd      = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(vNormal, vd), 0.0), uFresnelPower);

    vec3 col  = mix(uEmissive * uEmissiveIntensity, uColor, fresnel);
    col      += uColor * fresnel * 1.8;
    col      += uEmissive * uEmissiveIntensity * 0.4;

    float alpha = mix(0.45, 0.95, fresnel);
    gl_FragColor = vec4(col, alpha);
  }
`;

function makeMaterial(color: number, emissive: number) {
  return new THREE.ShaderMaterial({
    vertexShader:   FRESNEL_VERT,
    fragmentShader: FRESNEL_FRAG,
    uniforms: {
      uColor:             { value: new THREE.Color(color) },
      uEmissive:          { value: new THREE.Color(emissive) },
      uEmissiveIntensity: { value: 0.5 },
      uFresnelPower:      { value: 2.8 },
    },
    transparent: true,
    depthWrite:  false,
    side: THREE.FrontSide,
  });
}

// ─── Geometry factory (cached globally — shared by all instances) ─────────────
const GEO_CACHE: Partial<Record<FloatingObjectConfig['geometry'], THREE.BufferGeometry>> = {};
function getGeometry(type: FloatingObjectConfig['geometry']): THREE.BufferGeometry {
  if (!GEO_CACHE[type]) {
    switch (type) {
      case 'icosahedron':  GEO_CACHE[type] = new THREE.IcosahedronGeometry(1, 1); break;
      case 'octahedron':   GEO_CACHE[type] = new THREE.OctahedronGeometry(1, 0); break;
      case 'torus':        GEO_CACHE[type] = new THREE.TorusGeometry(1, 0.32, 12, 80); break;
      case 'torusKnot':    GEO_CACHE[type] = new THREE.TorusKnotGeometry(0.7, 0.22, 80, 12); break;
      case 'dodecahedron': GEO_CACHE[type] = new THREE.DodecahedronGeometry(1, 0); break;
      default:             GEO_CACHE[type] = new THREE.IcosahedronGeometry(1, 0); break;
    }
  }
  return GEO_CACHE[type]!;
}

// ─── Single object ────────────────────────────────────────────────────────────
interface ObjProps {
  config: FloatingObjectConfig;
  index:  number;
  mouseRef: MutableRefObject<MouseState>;
}

function FloatingObject({ config, index, mouseRef }: ObjProps) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const phase   = useMemo(() => index * (Math.PI * 2 / FLOATING_OBJECTS.length), [index]);

  const mat = useMemo(
    () => makeMaterial(config.color, config.emissive),
    [config.color, config.emissive]
  );
  const geo = useMemo(() => getGeometry(config.geometry), [config.geometry]);

  const onPointerEnter = useCallback((e: any) => {
    e.stopPropagation();
    document.body.classList.add('cursor-hover');
    gsap.to(meshRef.current.scale, {
      x: config.scale * 1.3, y: config.scale * 1.3, z: config.scale * 1.3,
      duration: 0.55, ease: 'back.out(1.5)',
    });
    gsap.to(mat.uniforms.uEmissiveIntensity, { value: 2.0, duration: 0.4, ease: 'power2.out' });
    gsap.to(mat.uniforms.uFresnelPower,      { value: 1.5, duration: 0.4, ease: 'power2.out' });
  }, [config.scale, mat]);

  const onPointerLeave = useCallback((e: any) => {
    e.stopPropagation();
    document.body.classList.remove('cursor-hover');
    gsap.to(meshRef.current.scale, {
      x: config.scale, y: config.scale, z: config.scale,
      duration: 0.7, ease: 'expo.out',
    });
    gsap.to(mat.uniforms.uEmissiveIntensity, { value: 0.5, duration: 0.5, ease: 'expo.out' });
    gsap.to(mat.uniforms.uFresnelPower,      { value: 2.8, duration: 0.5, ease: 'expo.out' });
  }, [config.scale, mat]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t  = clock.getElapsedTime();
    const { x: mx, y: my } = mouseRef.current;

    // Float
    meshRef.current.position.y = config.position[1] + Math.sin(t * 0.55 + phase) * config.amplitude;
    // Parallax — depth varies by index for layered 3D look
    const depth = 1.0 + index * 0.3;
    meshRef.current.position.x = config.position[0] + mx * depth;
    meshRef.current.position.z = config.position[2] + my * (depth * 0.5);
    // Rotation
    meshRef.current.rotation.x += config.speed * 0.004;
    meshRef.current.rotation.y += config.speed * 0.007;
  });

  useEffect(() => () => mat.dispose(), [mat]);

  return (
    <mesh
      ref={meshRef}
      geometry={geo}
      material={mat}
      scale={config.scale}
      position={config.position}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    />
  );
}

// ─── Container ───────────────────────────────────────────────────────────────
interface FloatingObjectsProps {
  mouseRef: MutableRefObject<MouseState>;
}

// Skip index 0 — that's the hero crystal, handled by DistortionObject
const SECONDARY_OBJECTS = FLOATING_OBJECTS.slice(1);

export default function FloatingObjects({ mouseRef }: FloatingObjectsProps) {
  return (
    <group>
      {SECONDARY_OBJECTS.map((config, i) => (
        <FloatingObject
          key={`${config.geometry}-${i}`}
          config={config}
          index={i + 1}  // offset by 1 since we skipped index 0
          mouseRef={mouseRef}
        />
      ))}
    </group>
  );
}