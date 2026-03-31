// components/UI/sections/ContactSection.tsx
// "SIGNAL" section — final section with contact/CTA.
// Large centered layout, transmit/signal visual motif.

'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const ringRef1   = useRef<HTMLDivElement>(null);
  const ringRef2   = useRef<HTMLDivElement>(null);
  const ringRef3   = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      const elements = gsap.utils.toArray<HTMLElement>('.contact-reveal');
      gsap.set(elements, { opacity: 0, y: 50 });

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 60%',
        onEnter: () => {
          gsap.to(elements, {
            opacity: 1,
            y: 0,
            duration: 1.1,
            stagger: 0.14,
            ease: 'expo.out',
          });

          // Animate rings expanding
          [ringRef1, ringRef2, ringRef3].forEach((ref, i) => {
            if (!ref.current) return;
            gsap.fromTo(
              ref.current,
              { scale: 0.3, opacity: 0 },
              {
                scale: 1,
                opacity: 1,
                duration: 1.6,
                delay: 0.2 + i * 0.2,
                ease: 'expo.out',
              }
            );
          });
        },
        once: true,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="section"
      style={{
        minHeight: '100vh',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '0 10vw',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Decorative signal rings */}
      {[ringRef1, ringRef2, ringRef3].map((ref, i) => (
        <div
          key={i}
          ref={ref}
          style={{
            position: 'absolute',
            width: `${300 + i * 200}px`,
            height: `${300 + i * 200}px`,
            borderRadius: '50%',
            border: `1px solid rgba(0,229,255,${0.08 - i * 0.02})`,
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            animation: `ping ${3 + i}s ease-in-out infinite ${i * 0.8}s`,
            pointerEvents: 'none',
          }}
        />
      ))}

      <style>{`
        @keyframes ping {
          0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.4; }
          50% { transform: translate(-50%, -50%) scale(1.05); opacity: 0.1; }
        }
      `}</style>

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Label */}
        <p className="section-label contact-reveal">03 / Signal</p>

        {/* Headline */}
        <h2
          className="contact-reveal"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2.5rem, 7vw, 5.5rem)',
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: '-0.03em',
            marginBottom: '12px',
            color: '#ffffff',
          }}
        >
          TRANSMIT
          <br />
          <span
            style={{
              background: 'linear-gradient(135deg, #00e5ff 0%, #a855f7 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            YOUR SIGNAL
          </span>
        </h2>

        {/* Coordinates decorative */}
        <p
          className="contact-reveal"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.65rem',
            letterSpacing: '0.3em',
            color: 'rgba(0,229,255,0.4)',
            marginBottom: '40px',
          }}
        >
          COORDS: 27.1767° N, 78.0081° E ◈ FREQUENCY: 60HZ
        </p>

        {/* Body text */}
        <p
          className="contact-reveal"
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '1rem',
            lineHeight: 1.8,
            color: 'rgba(255,255,255,0.35)',
            maxWidth: '460px',
            margin: '0 auto 48px',
            fontWeight: 300,
          }}
        >
          Ready to build something extraordinary? Let's create
          an experience that transcends the screen.
        </p>

        {/* CTA buttons */}
        <div
          className="contact-reveal"
          style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}
        >
          <a
            href="mailto:hello@void.io"
            className="btn-cta"
            style={{ minWidth: '200px', justifyContent: 'center' }}
          >
            Initiate Contact
          </a>

          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-cta"
            style={{
              borderColor: 'rgba(255,255,255,0.12)',
              color: 'rgba(255,255,255,0.5)',
              minWidth: '160px',
              justifyContent: 'center',
            }}
          >
            View Source
          </a>
        </div>

        {/* Footer meta */}
        <div
          className="contact-reveal"
          style={{
            marginTop: '80px',
            paddingTop: '32px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            display: 'flex',
            gap: '40px',
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}
        >
          {['Three.js', 'React Three Fiber', 'GSAP', 'Lenis', 'Next.js 14'].map((tech) => (
            <span
              key={tech}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.58rem',
                letterSpacing: '0.2em',
                color: 'rgba(255,255,255,0.18)',
                textTransform: 'uppercase',
              }}
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
