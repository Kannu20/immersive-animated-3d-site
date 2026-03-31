// hooks/useScrollProgress.ts
// Returns normalized scroll progress (0→1) and active section index.

'use client';

import { useState, useEffect, useRef } from 'react';
import { SECTIONS } from '@/lib/constants';

export interface ScrollState {
  progress: number;
  sectionIndex: number;
  velocity: number;
}

export function useScrollProgress(): ScrollState {
  const [state, setState] = useState<ScrollState>({
    progress: 0,
    sectionIndex: 0,
    velocity: 0,
  });

  const lastScrollY = useRef(0);

  useEffect(() => {
    const update = () => {
      const scrollTop = window.scrollY;
      const maxScroll  = document.documentElement.scrollHeight - window.innerHeight;
      const progress   = maxScroll > 0 ? scrollTop / maxScroll : 0;
      const velocity   = scrollTop - lastScrollY.current;

      lastScrollY.current = scrollTop;

      const sectionIndex = SECTIONS.findIndex(
        (s) => progress >= s.scrollRange[0] && progress < s.scrollRange[1]
      );

      setState({
        progress: Math.max(0, Math.min(1, progress)),
        sectionIndex: sectionIndex >= 0 ? sectionIndex : SECTIONS.length - 1,
        velocity,
      });
    };

    window.addEventListener('scroll', update, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', update);
    };
  }, []);

  return state;
}
