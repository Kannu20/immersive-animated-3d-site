// components/UI/Overlay.tsx
// Composes all HTML UI sections into the scrollable overlay.
// Total scroll height = 400vh (4 sections × 100vh each).
// The scroll-container height drives the GSAP ScrollTrigger for the camera.

import Nav            from './Nav';
import HeroSection    from './sections/HeroSection';
import AboutSection   from './sections/AboutSection';
import WorkSection    from './sections/WorkSection';
import ContactSection from './sections/ContactSection';

export default function Overlay() {
  return (
    <>
      {/* Fixed navigation */}
      <Nav />

      {/*
        The scroll container must have enough height to drive
        all camera animations. 400vh = 4 full sections.
        The canvas is fixed, so scrolling this div is what
        advances the GSAP ScrollTrigger.
      */}
      <div
        style={{
          minHeight: '400vh',   // 4 sections × 100vh
          width: '100%',
          position: 'relative',
        }}
      >
        <HeroSection />
        <AboutSection />
        <WorkSection />
        <ContactSection />
      </div>
    </>
  );
}
