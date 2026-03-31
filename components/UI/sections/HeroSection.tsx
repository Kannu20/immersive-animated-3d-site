// components/UI/sections/HeroSection.tsx
// The opening section — large glitch title, tagline, scroll prompt.
// Animates in after loading screen clears (~2.6s).
// GSAP animates each word/line in with staggered reveals.

'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef     = useRef<HTMLHeadingElement>(null);
  const subRef       = useRef<HTMLParagraphElement>(null);
  const ctaRef       = useRef<HTMLDivElement>(null);
  const scrollRef    = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Wait for loading to clear
    const delay = 2.7;

    const ctx = gsap.context(() => {
      // Set initial states
      gsap.set([titleRef.current, subRef.current, ctaRef.current, scrollRef.current], {
        opacity: 0,
        y: 50,
      });

      // Staggered entrance
      gsap.to(titleRef.current, {
        opacity: 1, y: 0,
        duration: 1.4,
        ease: 'expo.out',
        delay: delay,
      });

      gsap.to(subRef.current, {
        opacity: 1, y: 0,
        duration: 1.2,
        ease: 'expo.out',
        delay: delay + 0.3,
      });

      gsap.to(ctaRef.current, {
        opacity: 1, y: 0,
        duration: 1.0,
        ease: 'expo.out',
        delay: delay + 0.55,
      });

      gsap.to(scrollRef.current, {
        opacity: 1, y: 0,
        duration: 0.8,
        ease: 'expo.out',
        delay: delay + 0.8,
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      className="section"
      ref={containerRef}
      style={{ minHeight: '100vh' }}
    >
      <div style={{ maxWidth: '800px' }}>
        {/* Overline label */}
        <p className="section-label" style={{ opacity: 0.6, marginBottom: '24px' }}>
          ◈ Immersive Experience / 2024
        </p>

        {/* Main hero title with glitch effect */}
        <h1
          ref={titleRef}
          className="glitch"
          data-text="BEYOND THE VOID"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(3rem, 8vw, 7rem)',
            fontWeight: 900,
            lineHeight: 0.95,
            letterSpacing: '-0.02em',
            color: '#ffffff',
            textShadow: '0 0 60px rgba(0,229,255,0.2)',
            marginBottom: '32px',
          }}
        >
          BEYOND
          <br />
          <span
            style={{
              background: 'linear-gradient(135deg, #00e5ff 0%, #00f5a0 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            THE VOID
          </span>
        </h1>

        {/* Subtitle */}
        <p
          ref={subRef}
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 'clamp(0.9rem, 1.6vw, 1.15rem)',
            lineHeight: 1.7,
            color: 'rgba(255,255,255,0.45)',
            maxWidth: '480px',
            marginBottom: '48px',
            fontWeight: 300,
          }}
        >
          An immersive journey through digital space. Where geometry meets
          consciousness — a new dimension of interactive experience.
        </p>

        {/* CTA */}
        <div ref={ctaRef} style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <a
            href="#about"
            className="btn-cta"
            onClick={(e) => {
              e.preventDefault();
              const max    = document.documentElement.scrollHeight - window.innerHeight;
              window.scrollTo({ top: max * 0.28, behavior: 'smooth' });
            }}
          >
            <span>Enter</span>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 7h12M7 1l6 6-6 6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>

          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.65rem',
              letterSpacing: '0.2em',
              color: 'rgba(255,255,255,0.2)',
              textTransform: 'uppercase',
            }}
          >
            Scroll to explore
          </span>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        ref={scrollRef}
        style={{
          position: 'absolute',
          bottom: '48px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.55rem',
            letterSpacing: '0.3em',
            color: 'rgba(255,255,255,0.2)',
            textTransform: 'uppercase',
          }}
        >
          Scroll
        </span>
        {/* Animated scroll line */}
        <div
          style={{
            width: '1px',
            height: '48px',
            background: 'linear-gradient(to bottom, rgba(0,229,255,0.6), transparent)',
            animation: 'scrollPulse 2s ease-in-out infinite',
          }}
        />
        <style>{`
          @keyframes scrollPulse {
            0%, 100% { opacity: 0.3; transform: scaleY(1); }
            50% { opacity: 1; transform: scaleY(1.1); }
          }
        `}</style>
      </div>
    </section>
  );
}
