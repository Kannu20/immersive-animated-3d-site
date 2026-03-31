// components/Scene/SectionTransition.tsx
// Fullscreen warp-flash effect that fires when scroll crosses section boundaries.
//
// Visual design:
//   A set of thin colored bands sweep horizontally across the screen in
//   staggered waves — like a CRT scan reset or a holographic glitch.
//   Triggered by crossing each 25% scroll threshold.
//   Duration: ~600ms per transition. Subtle enough not to interrupt readability.
//
// Implementation:
//   HTML overlay positioned above the canvas (z-index 50).
//   GSAP animates clipPath + opacity on each bar.
//   Using HTML/CSS here (not THREE.js) keeps post-processing clean —
//   this effect should NOT be affected by bloom/vignette.
//
// Why not a Three.js shader?
//   A screen-space THREE mesh requires complex camera-space math and interacts
//   with post-processing unpredictably. HTML overlay is simpler, zero draw calls,
//   and gives precise control over layering.

'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Section boundary thresholds (normalized 0→1)
const THRESHOLDS = [0.25, 0.5, 0.75];
// How many horizontal bars in the sweep
const BAR_COUNT = 12;

export default function SectionTransition() {
  const containerRef = useRef<HTMLDivElement>(null);
  const lastSection  = useRef(-1);
  const isAnimating  = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Get bars
    const bars = Array.from(container.querySelectorAll<HTMLElement>('.trans-bar'));

    const triggerTransition = (dir: 'down' | 'up') => {
      if (isAnimating.current) return;
      isAnimating.current = true;

      const tl = gsap.timeline({
        onComplete: () => { isAnimating.current = false; },
      });

      // Phase 1: bars sweep IN from left (or right if going up)
      const xStart = dir === 'down' ? '-100%' : '100%';
      const xEnd   = dir === 'down' ? '100%'  : '-100%';

      tl.set(bars, { x: xStart, opacity: 1 })
        .to(bars, {
          x: '0%',
          duration: 0.18,
          stagger: { amount: 0.12, from: dir === 'down' ? 'start' : 'end' },
          ease: 'power2.in',
        })
        // Phase 2: flash peak — very brief hold
        .to(container, { opacity: 1, duration: 0.05 })
        // Phase 3: bars sweep OUT
        .to(bars, {
          x: xEnd,
          duration: 0.28,
          stagger: { amount: 0.15, from: dir === 'down' ? 'end' : 'start' },
          ease: 'expo.out',
        })
        .set(container, { opacity: 0 });
    };

    // Watch scroll for section boundary crossings
    const onScroll = () => {
      const maxScroll  = document.documentElement.scrollHeight - window.innerHeight;
      const progress   = maxScroll > 0 ? window.scrollY / maxScroll : 0;

      // Determine current section
      const section = Math.floor(progress / 0.25);
      const clampedSection = Math.min(section, 3);

      if (lastSection.current !== -1 && clampedSection !== lastSection.current) {
        const dir = clampedSection > lastSection.current ? 'down' : 'up';
        triggerTransition(dir);
      }

      lastSection.current = clampedSection;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Build bar colours — alternating palette hues
  const barColors = [
    'rgba(0,229,255,0.35)',
    'rgba(0,180,216,0.25)',
    'rgba(168,85,247,0.30)',
    'rgba(0,245,160,0.25)',
    'rgba(0,229,255,0.20)',
    'rgba(255,214,10,0.25)',
    'rgba(0,229,255,0.35)',
    'rgba(168,85,247,0.20)',
    'rgba(0,245,160,0.30)',
    'rgba(0,180,216,0.25)',
    'rgba(0,229,255,0.20)',
    'rgba(168,85,247,0.25)',
  ];

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        pointerEvents: 'none',
        overflow: 'hidden',
        opacity: 0,
      }}
    >
      {Array.from({ length: BAR_COUNT }).map((_, i) => (
        <div
          key={i}
          className="trans-bar"
          style={{
            position: 'absolute',
            left: 0,
            width: '110%',                         // Slightly over-wide to prevent gaps
            height: `${100 / BAR_COUNT}%`,
            top:    `${(i / BAR_COUNT) * 100}%`,
            background: barColors[i % barColors.length],
            backdropFilter: 'blur(2px)',
            transform: 'translateX(-100%)',
            willChange: 'transform',
            mixBlendMode: 'screen',                // Additive over the 3D canvas
          }}
        />
      ))}

      {/* Central flash pulse */}
      <div
        className="trans-flash"
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at center, rgba(0,229,255,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}