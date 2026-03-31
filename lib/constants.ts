// lib/constants.ts
// Centralized configuration for scroll sections, camera keyframes,
// colors, and performance settings.
//
// Having these in one place makes it trivial to tune the experience
// without hunting through component files.

import * as THREE from 'three';

// ─── Section Definitions ───────────────────────────────────────────────────
// Each section has a scroll progress range [start, end] normalized 0→1,
// a camera target position, and a look-at point.

export interface SectionConfig {
  id: string;
  label: string;
  scrollRange: [number, number]; // [start, end] normalized 0–1
  cameraPosition: THREE.Vector3;
  cameraLookAt: THREE.Vector3;
  fogDensity: number;
  lightIntensity: number;
}

export const SECTIONS: SectionConfig[] = [
  {
    id: 'hero',
    label: '00 / VOID',
    scrollRange: [0, 0.25],
    cameraPosition: new THREE.Vector3(0, 2, 18),
    cameraLookAt:   new THREE.Vector3(0, 0, 0),
    fogDensity: 0.018,
    lightIntensity: 1.0,
  },
  {
    id: 'about',
    label: '01 / ORIGIN',
    scrollRange: [0.25, 0.5],
    cameraPosition: new THREE.Vector3(-8, 4, 10),
    cameraLookAt:   new THREE.Vector3(-2, 0, 0),
    fogDensity: 0.025,
    lightIntensity: 0.8,
  },
  {
    id: 'work',
    label: '02 / MATTER',
    scrollRange: [0.5, 0.75],
    cameraPosition: new THREE.Vector3(8, 1, 8),
    cameraLookAt:   new THREE.Vector3(2, 0, 0),
    fogDensity: 0.03,
    lightIntensity: 1.2,
  },
  {
    id: 'contact',
    label: '03 / SIGNAL',
    scrollRange: [0.75, 1.0],
    cameraPosition: new THREE.Vector3(0, 6, 5),
    cameraLookAt:   new THREE.Vector3(0, 0, 0),
    fogDensity: 0.04,
    lightIntensity: 0.6,
  },
];

// ─── Colors ────────────────────────────────────────────────────────────────
export const COLORS = {
  void:    0x020408,
  deep:    0x050d18,
  cyan:    0x00e5ff,
  teal:    0x00b4d8,
  gold:    0xffd60a,
  plasma:  0xa855f7,
  aurora:  0x00f5a0,
  fog:     0x020d1a,
} as const;

// ─── Mouse Parallax ─────────────────────────────────────────────────────────
export const PARALLAX = {
  strength:  0.015,  // How strongly mouse moves camera (radians per unit)
  smoothing: 0.08,   // Lerp factor — lower = smoother / slower
} as const;

// ─── Performance ────────────────────────────────────────────────────────────
export const PERF = {
  pixelRatio:      Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 2),
  shadowMapSize:   1024,
  antialias:       false, // Disabled — FXAA in post-processing handles it
  powerPreference: 'high-performance' as const,
} as const;

// ─── Floating Objects Config ─────────────────────────────────────────────────
export interface FloatingObjectConfig {
  geometry:  'icosahedron' | 'octahedron' | 'torus' | 'torusKnot' | 'dodecahedron';
  position:  [number, number, number];
  rotation:  [number, number, number];
  scale:     number;
  color:     number;
  emissive:  number;
  speed:     number; // Rotation speed multiplier
  amplitude: number; // Floating amplitude
}

export const FLOATING_OBJECTS: FloatingObjectConfig[] = [
  {
    geometry:  'icosahedron',
    position:  [0, 0, 0],
    rotation:  [0.5, 0.3, 0],
    scale:     1.8,
    color:     COLORS.cyan,
    emissive:  COLORS.teal,
    speed:     0.3,
    amplitude: 0.4,
  },
  {
    geometry:  'octahedron',
    position:  [-5, -1, -3],
    rotation:  [0.2, 0.8, 0.1],
    scale:     1.1,
    color:     COLORS.plasma,
    emissive:  0x6b21a8,
    speed:     0.5,
    amplitude: 0.6,
  },
  {
    geometry:  'torusKnot',
    position:  [5.5, 1, -2],
    rotation:  [0.8, 0.2, 0.4],
    scale:     0.7,
    color:     COLORS.gold,
    emissive:  0x7a5200,
    speed:     0.2,
    amplitude: 0.3,
  },
  {
    geometry:  'dodecahedron',
    position:  [-3, 3, -6],
    rotation:  [0.1, 0.5, 0.9],
    scale:     0.9,
    color:     COLORS.aurora,
    emissive:  0x003d28,
    speed:     0.4,
    amplitude: 0.5,
  },
  {
    geometry:  'torus',
    position:  [3, -2, -4],
    rotation:  [1.5, 0.3, 0.2],
    scale:     0.8,
    color:     COLORS.teal,
    emissive:  0x004d5c,
    speed:     0.6,
    amplitude: 0.4,
  },
  {
    geometry:  'octahedron',
    position:  [7, 2.5, -8],
    rotation:  [0.4, 1.1, 0.6],
    scale:     1.3,
    color:     COLORS.cyan,
    emissive:  COLORS.teal,
    speed:     0.25,
    amplitude: 0.7,
  },
];

// ─── Grid Config ─────────────────────────────────────────────────────────────
export const GRID = {
  size:       80,
  divisions:  40,
  color1:     0x0a1628,
  color2:     0x0a2040,
  positionY:  -4,
} as const;
