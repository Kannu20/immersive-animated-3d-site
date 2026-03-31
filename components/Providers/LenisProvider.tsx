// components/Providers/LenisProvider.tsx
// Wraps the app with Lenis smooth scrolling.
// Integrates Lenis's RAF loop with GSAP's ticker for perfect sync.
//
// Why GSAP ticker? Lenis needs to run its update() inside a requestAnimationFrame.
// Using GSAP's ticker ensures that GSAP animations, ScrollTrigger, and Lenis
// all share the same rAF, preventing frame-doubling and scroll jank.

'use client';

import { useEffect, useRef, ReactNode } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// Singleton — export for use in hooks
export let lenisInstance: Lenis | null = null;

interface LenisProviderProps {
  children: ReactNode;
}

export default function LenisProvider({ children }: LenisProviderProps) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // Initialize Lenis with configuration tuned for an immersive feel
    const lenis = new Lenis({
      duration: 1.6,           // Scroll animation duration in seconds
      easing: (t) =>          // Custom easing — smooth deceleration
        Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.9,   // Slightly reduce wheel sensitivity
      touchMultiplier: 1.5,
      infinite: false,
    });

    lenisRef.current = lenis;
    lenisInstance = lenis;

    // ─── GSAP Ticker Integration ───────────────────────
    // Add Lenis's update to GSAP's unified tick loop.
    // This means every frame: GSAP ticks → Lenis updates → ScrollTrigger refreshes.
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000); // GSAP time is in seconds, Lenis expects ms
    });

    // Disable GSAP's default lag smoothing so Lenis controls the pacing
    gsap.ticker.lagSmoothing(0);

    // Keep ScrollTrigger in sync with Lenis scroll position
    lenis.on('scroll', ScrollTrigger.update);

    // ─── Cleanup ───────────────────────────────────────
    return () => {
      gsap.ticker.remove((time) => lenis.raf(time * 1000));
      lenis.destroy();
      lenisRef.current = null;
      lenisInstance = null;
    };
  }, []);

  return <>{children}</>;
}
