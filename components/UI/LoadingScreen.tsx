// components/UI/LoadingScreen.tsx
// Full-screen loading overlay shown while the 3D scene initializes.
// Fades out after ~2.4s (matches loading bar CSS animation).
// The Scene component triggers the hide via #loading-screen.classList.add('hidden')

'use client';

export default function LoadingScreen() {
  return (
    <div id="loading-screen" aria-hidden="true">
      <p
        style={{
          fontFamily: 'var(--font-display, monospace)',
          fontSize: '0.65rem',
          letterSpacing: '0.4em',
          textTransform: 'uppercase',
          color: 'rgba(0, 229, 255, 0.6)',
          marginBottom: '8px',
        }}
      >
        INITIALIZING VOID
      </p>

      <div className="loading-bar" />

      <p
        style={{
          fontFamily: 'var(--font-mono, monospace)',
          fontSize: '0.6rem',
          letterSpacing: '0.2em',
          color: 'rgba(255,255,255,0.2)',
          marginTop: '16px',
        }}
      >
        LOADING ASSETS...
      </p>
    </div>
  );
}
