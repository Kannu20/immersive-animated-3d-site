// hooks/useMouseParallax.ts
// Tracks normalized mouse position (-1 to +1 on both axes) with lerp smoothing.
// This smoothed value is used to subtly offset the camera,
// creating a natural parallax depth effect.
//
// Smoothing is done via a custom rAF loop (not React state on every mousemove)
// so we never trigger re-renders — values flow directly to Three.js.

'use client';

import { useEffect, useRef } from 'react';
import { PARALLAX } from '@/lib/constants';

export interface MouseState {
  x: number;  // -1 (left) to +1 (right)
  y: number;  // -1 (bottom) to +1 (top)  [inverted from screen coords]
  rawX: number;
  rawY: number;
}

// We use a ref-based approach so Three.js can read the latest value
// without React re-renders in the hot path.
export function useMouseParallax(): React.MutableRefObject<MouseState> {
  const mouseRef = useRef<MouseState>({
    x: 0, y: 0, rawX: 0, rawY: 0,
  });

  useEffect(() => {
    // Target (raw mouse, updated on every move)
    let targetX = 0;
    let targetY = 0;

    const onMouseMove = (e: MouseEvent) => {
      // Normalize to -1 → +1
      targetX = (e.clientX / window.innerWidth)  * 2 - 1;
      targetY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    // ─── Lerp loop ──────────────────────────────────────────
    // Runs every frame and smoothly approaches the target position.
    // This avoids jumpy camera movement on fast mouse moves.
    let rafId: number;
    const loop = () => {
      const { smoothing } = PARALLAX;

      mouseRef.current.rawX = targetX;
      mouseRef.current.rawY = targetY;

      // Lerp current towards target
      mouseRef.current.x += (targetX - mouseRef.current.x) * smoothing;
      // Invert Y so moving mouse up → positive Y (more natural for 3D)
      mouseRef.current.y += (-targetY - mouseRef.current.y) * smoothing;

      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return mouseRef;
}
