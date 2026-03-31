// components/UI/Nav.tsx
// Fixed top navigation. Minimal — just a logo mark and section links.
// Scroll-spy highlights the active section.

'use client';

import { useEffect, useRef, useState } from 'react';
import { SECTIONS } from '@/lib/constants';

export default function Nav() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [visible, setVisible]         = useState(false);

  // Fade in after loading screen
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 2600);
    return () => clearTimeout(t);
  }, []);

  // Scroll-spy
  useEffect(() => {
    const onScroll = () => {
      const max  = document.documentElement.scrollHeight - window.innerHeight;
      const prog = max > 0 ? window.scrollY / max : 0;

      const idx = SECTIONS.findIndex(
        (s) => prog >= s.scrollRange[0] && prog < s.scrollRange[1]
      );
      setActiveIndex(idx >= 0 ? idx : SECTIONS.length - 1);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll to section
  const scrollTo = (index: number) => {
    const max      = document.documentElement.scrollHeight - window.innerHeight;
    const target   = SECTIONS[index].scrollRange[0] * max;
    window.scrollTo({ top: target, behavior: 'smooth' });
  };

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '28px 48px',
        opacity: visible ? 1 : 0,
        transition: 'opacity 1s ease',
        pointerEvents: visible ? 'all' : 'none',
        background: 'linear-gradient(to bottom, rgba(2,4,8,0.6) 0%, transparent 100%)',
        backdropFilter: 'blur(0px)',
      }}
    >
      {/* Logo */}
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.1rem',
          letterSpacing: '0.3em',
          color: 'rgba(0, 229, 255, 0.9)',
          fontWeight: 700,
          cursor: 'pointer',
          textShadow: '0 0 20px rgba(0, 229, 255, 0.4)',
        }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        VOID
      </div>

      {/* Section links */}
      <div style={{ display: 'flex', gap: '40px', alignItems: 'center' }}>
        {SECTIONS.map((section, i) => (
          <button
            key={section.id}
            onClick={() => scrollTo(i)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.65rem',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: activeIndex === i
                ? 'rgba(0, 229, 255, 0.9)'
                : 'rgba(255, 255, 255, 0.3)',
              transition: 'color 0.4s ease',
              position: 'relative',
              paddingBottom: '4px',
            }}
          >
            {section.label}
            {/* Active indicator dot */}
            {activeIndex === i && (
              <span
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '4px',
                  height: '4px',
                  borderRadius: '50%',
                  background: 'var(--color-cyan)',
                  boxShadow: '0 0 6px var(--color-cyan)',
                }}
              />
            )}
          </button>
        ))}
      </div>
    </nav>
  );
}
