// components/UI/sections/AboutSection.tsx
// "ORIGIN" section — reveals on scroll via GSAP ScrollTrigger.
// Split text into lines that slide up with stagger.
// Right side: animated stat counters.

'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const STATS = [
  { value: '∞',    label: 'Dimensions explored' },
  { value: '3D',   label: 'Interactive canvas' },
  { value: '60',   label: 'FPS optimized' },
  { value: 'HDR',  label: 'Post processing' },
];

export default function AboutSection() {
  const sectionRef  = useRef<HTMLElement>(null);
  const linesRef    = useRef<HTMLDivElement>(null);
  const statsRef    = useRef<HTMLDivElement>(null);
  const dividerRef  = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      // ─── Lines reveal ────────────────────────────────────────────────
      const lines = gsap.utils.toArray<HTMLElement>('.about-line');

      gsap.set(lines, { opacity: 0, y: 60 });
      gsap.set(dividerRef.current, { scaleX: 0, transformOrigin: 'left center' });
      gsap.set('.stat-item', { opacity: 0, y: 30 });

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 60%',
        onEnter: () => {
          // Stagger lines up
          gsap.to(lines, {
            opacity: 1,
            y: 0,
            duration: 1.1,
            stagger: 0.12,
            ease: 'expo.out',
          });

          // Divider expand
          gsap.to(dividerRef.current, {
            scaleX: 1,
            duration: 1.2,
            delay: 0.3,
            ease: 'expo.out',
          });

          // Stats pop in
          gsap.to('.stat-item', {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.1,
            delay: 0.5,
            ease: 'back.out(1.7)',
          });
        },
        once: true,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="section"
      style={{ minHeight: '100vh', gap: '80px', flexWrap: 'wrap' }}
    >
      {/* Left — text content */}
      <div ref={linesRef} style={{ flex: '1 1 400px', maxWidth: '520px' }}>
        <p className="section-label about-line">01 / Origin</p>

        <h2
          className="about-line"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2rem, 5vw, 3.8rem)',
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: '-0.02em',
            marginBottom: '0',
          }}
        >
          <span style={{ color: '#ffffff' }}>Where </span>
          <span
            style={{
              background: 'linear-gradient(135deg, #a855f7, #00e5ff)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            matter
          </span>
          <br />
          <span style={{ color: '#ffffff' }}>meets </span>
          <span
            style={{
              background: 'linear-gradient(135deg, #00e5ff, #00f5a0)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            light
          </span>
        </h2>

        {/* Custom divider */}
        <div
          ref={dividerRef}
          style={{
            width: '80px',
            height: '1px',
            background: 'linear-gradient(90deg, #00e5ff, transparent)',
            margin: '28px 0',
          }}
        />

        <p
          className="about-line"
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '1rem',
            lineHeight: 1.8,
            color: 'rgba(255,255,255,0.45)',
            fontWeight: 300,
            marginBottom: '16px',
          }}
        >
          This project explores the frontier of real-time 3D on the web —
          pushing what's possible with WebGL, post-processing, and physics-driven
          interaction inside a browser.
        </p>

        <p
          className="about-line"
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '1rem',
            lineHeight: 1.8,
            color: 'rgba(255,255,255,0.3)',
            fontWeight: 300,
          }}
        >
          Built with React Three Fiber, GSAP ScrollTrigger, and Lenis —
          every frame is deliberately crafted for maximum performance and
          maximum atmosphere.
        </p>
      </div>

      {/* Right — stats grid */}
      <div
        ref={statsRef}
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '2px',
          flex: '0 0 auto',
          alignSelf: 'center',
        }}
      >
        {STATS.map((stat) => (
          <div
            key={stat.value}
            className="stat-item"
            style={{
              padding: '32px 28px',
              border: '1px solid rgba(255,255,255,0.06)',
              background: 'rgba(255,255,255,0.02)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2rem',
                fontWeight: 700,
                color: '#00e5ff',
                textShadow: '0 0 20px rgba(0,229,255,0.4)',
                marginBottom: '8px',
                letterSpacing: '-0.02em',
              }}
            >
              {stat.value}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.6rem',
                letterSpacing: '0.2em',
                color: 'rgba(255,255,255,0.3)',
                textTransform: 'uppercase',
              }}
            >
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
