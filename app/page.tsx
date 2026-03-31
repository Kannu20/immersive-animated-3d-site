// app/page.tsx
// Main page — composes the fixed 3D scene and the scrollable UI overlay.
//
// Architecture:
//   ┌─ Fixed layer (z:0) ─────────────────────────┐
//   │  Three.js Canvas (R3F)                       │
//   │   ├─ Camera (scroll + mouse driven)          │
//   │   ├─ Lights                                  │
//   │   ├─ Environment (fog, grid, particles)      │
//   │   ├─ FloatingObjects (interactive meshes)    │
//   │   └─ PostProcessing (bloom, depth of field)  │
//   └──────────────────────────────────────────────┘
//   ┌─ Scroll layer (z:10) ───────────────────────┐
//   │  HTML UI Overlay                             │
//   │   ├─ Cursor                                  │
//   │   ├─ Nav                                     │
//   │   ├─ Hero section                            │
//   │   ├─ About section                           │
//   │   ├─ Work section                            │
//   │   └─ Contact section                         │
//   └──────────────────────────────────────────────┘

'use client';

import dynamic from 'next/dynamic';
import Overlay from '@/components/UI/Overlay';
import Cursor from '@/components/UI/Cursor';
import LoadingScreen from '@/components/UI/LoadingScreen';

// Dynamically import the 3D scene — disables SSR (Three.js is browser-only)
const Scene = dynamic(() => import('@/components/Scene'), {
  ssr: false,
  loading: () => null,
});

export default function Home() {
  return (
    <>
      {/* Loading screen — fades out when scene is ready */}
      <LoadingScreen />

      {/* Custom cursor */}
      <Cursor />

      {/* Fixed fullscreen 3D canvas */}
      <div id="canvas-container">
        <Scene />
      </div>

      {/* Scrollable HTML overlay */}
      <div id="scroll-container">
        <Overlay />
      </div>
    </>
  );
}
