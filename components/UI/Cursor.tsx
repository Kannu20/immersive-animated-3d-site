// components/UI/Cursor.tsx
// Custom cursor system — replaces the OS cursor with a stylized dot + ring.
//
// Behavior:
//  • Inner dot — follows mouse exactly (no lag)
//  • Outer ring — follows with slight lerp delay (trailing effect)
//  • Hover state — larger, color-shifted (set via CSS class on body)
//  • Hides when mouse leaves window
//
// We use direct DOM manipulation (not React state) for cursor position
// because updating React state on every mousemove would cause excessive re-renders.
// The cursor runs completely outside React's render cycle.

'use client';

import { useEffect, useRef } from 'react';

export default function Cursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef   = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const ring   = ringRef.current;
    if (!cursor || !ring) return;

    let mouseX = -100, mouseY = -100;
    let ringX  = -100, ringY  = -100;
    let rafId: number;

    // ─── Mouse tracking ─────────────────────────────────────────────────
    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    // ─── Hide on leave / show on enter ──────────────────────────────────
    const onMouseLeave = () => {
      cursor.style.opacity = '0';
      ring.style.opacity   = '0';
    };

    const onMouseEnter = () => {
      cursor.style.opacity = '1';
      ring.style.opacity   = '1';
    };

    document.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);

    // ─── Animation loop ─────────────────────────────────────────────────
    // Cursor dot: direct position (no lag)
    // Cursor ring: lerped position (trailing effect)
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const animate = () => {
      // Dot — instant
      cursor.style.left = `${mouseX}px`;
      cursor.style.top  = `${mouseY}px`;

      // Ring — lerped (0.12 = snappy but still visible lag)
      ringX = lerp(ringX, mouseX, 0.12);
      ringY = lerp(ringY, mouseY, 0.12);
      ring.style.left = `${ringX}px`;
      ring.style.top  = `${ringY}px`;

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div id="cursor" ref={cursorRef} />
      <div id="cursor-ring" ref={ringRef} />
    </>
  );
}
