// components/UI/sections/WorkSection.tsx
// "MATTER" section — feature/work showcase.
// Cards reveal with scroll stagger + hover lift effect.

'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const FEATURES = [
  {
    number: '01',
    title: 'Scroll Camera',
    desc: 'GSAP ScrollTrigger drives cinematic camera paths through 3D space. Each section has precise keyframes.',
    tag: 'THREE.JS',
    color: '#00e5ff',
  },
  {
    number: '02',
    title: 'Mouse Parallax',
    desc: 'Normalized mouse position creates a secondary camera offset — adding life and depth to every frame.',
    tag: 'INTERACTION',
    color: '#a855f7',
  },
  {
    number: '03',
    title: 'Post Processing',
    desc: 'HDR bloom, depth of field, chromatic aberration, film grain, and SMAA — full cinematic pipeline.',
    tag: 'VFX',
    color: '#00f5a0',
  },
  {
    number: '04',
    title: 'Dynamic Lighting',
    desc: '4 colored point lights orbit the scene in unique sine-wave paths, creating organic light play.',
    tag: 'RENDER',
    color: '#ffd60a',
  },
];

export default function WorkSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.work-card');

      gsap.set(cards, { opacity: 0, y: 80 });

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 55%',
        onEnter: () => {
          gsap.to(cards, {
            opacity: 1,
            y: 0,
            duration: 1.0,
            stagger: 0.15,
            ease: 'expo.out',
          });
        },
        once: true,
      });

      // Title lines
      const titleLines = gsap.utils.toArray<HTMLElement>('.work-title-line');
      gsap.set(titleLines, { opacity: 0, x: -40 });

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 70%',
        onEnter: () => {
          gsap.to(titleLines, {
            opacity: 1,
            x: 0,
            duration: 1.2,
            stagger: 0.1,
            ease: 'expo.out',
          });
        },
        once: true,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="work"
      ref={sectionRef}
      className="section"
      style={{
        minHeight: '100vh',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: '64px',
        paddingTop: '120px',
        paddingBottom: '120px',
      }}
    >
      {/* Header */}
      <div>
        <p className="section-label work-title-line">02 / Matter</p>
        <h2
          className="work-title-line"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: '-0.02em',
          }}
        >
          <span style={{ color: 'rgba(255,255,255,0.9)' }}>What lives</span>
          <br />
          <span
            style={{
              background: 'linear-gradient(135deg, #ffd60a, #ff8c00)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            inside
          </span>
        </h2>
      </div>

      {/* Feature cards grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '2px',
          width: '100%',
          maxWidth: '1100px',
        }}
      >
        {FEATURES.map((feat) => (
          <div
            key={feat.number}
            className="work-card"
            style={{
              padding: '40px 32px',
              border: '1px solid rgba(255,255,255,0.05)',
              background: 'rgba(255,255,255,0.02)',
              backdropFilter: 'blur(16px)',
              position: 'relative',
              overflow: 'hidden',
              transition: 'border-color 0.4s ease, background 0.4s ease',
              cursor: 'default',
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget;
              el.style.borderColor = `${feat.color}30`;
              el.style.background  = `${feat.color}08`;
              document.body.classList.add('cursor-hover');
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget;
              el.style.borderColor = 'rgba(255,255,255,0.05)';
              el.style.background  = 'rgba(255,255,255,0.02)';
              document.body.classList.remove('cursor-hover');
            }}
          >
            {/* Number */}
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '3.5rem',
                fontWeight: 900,
                color: `${feat.color}12`,
                lineHeight: 1,
                position: 'absolute',
                top: '20px',
                right: '24px',
                letterSpacing: '-0.04em',
              }}
            >
              {feat.number}
            </div>

            {/* Tag */}
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.55rem',
                letterSpacing: '0.3em',
                color: feat.color,
                textTransform: 'uppercase',
                marginBottom: '20px',
                opacity: 0.8,
              }}
            >
              ◈ {feat.tag}
            </div>

            {/* Title */}
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.15rem',
                fontWeight: 600,
                letterSpacing: '0.02em',
                color: '#ffffff',
                marginBottom: '16px',
              }}
            >
              {feat.title}
            </h3>

            {/* Description */}
            <p
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '0.875rem',
                lineHeight: 1.7,
                color: 'rgba(255,255,255,0.35)',
                fontWeight: 300,
              }}
            >
              {feat.desc}
            </p>

            {/* Bottom accent line */}
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '1px',
                background: `linear-gradient(90deg, ${feat.color}40, transparent)`,
                opacity: 0,
                transition: 'opacity 0.4s ease',
              }}
              className="card-accent"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
