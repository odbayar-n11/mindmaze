'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { prefersReducedMotion } from '@/lib/motion';

/**
 * Scroll pop-up for every page: blocks that start below the fold are hidden, then each one
 * pops up from below as soon as its top edge enters the screen (no stagger or wait, so scrolling never lands on blank space for long). Blocks already on screen at load
 * are left alone so the hero keeps its own animation.
 */
export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          io.unobserve(el);
          el.classList.add('sr-in');
          el.classList.remove('sr');
          window.setTimeout(() => el.classList.remove('sr-in'), 600);
        }
      },
      { threshold: 0, rootMargin: '0px 0px -4% 0px' },
    );

    const scan = () => {
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>('main section > *, main section > * > *, section > *, section > * > *').forEach((el, i) => {
        if (seen.has(el)) return;
        seen.add(el);
        const cs = getComputedStyle(el);
        if (cs.position === 'absolute' || cs.position === 'fixed' || cs.display === 'none' || cs.display === 'inline') return;
        if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.tagName === 'svg') return;
        // data-no-reveal: blocks with their own motion (e.g. the sliding photo strip on /puzzles, far wider
        // than the screen, so it could never reach the visibility threshold) opt out
        if (el.closest('header, nav, [aria-hidden="true"], [data-no-reveal]')) return;
        const r = el.getBoundingClientRect();
        if (r.height < 20 || r.top < vh * 0.9) return; // already visible: leave it
        el.dataset.srIdx = String(i);
        el.classList.add('sr');
        io.observe(el);
      });
    };

    const timers = [350, 1300, 2800].map((ms) => window.setTimeout(scan, ms));
    return () => {
      timers.forEach(clearTimeout);
      io.disconnect();
      document.querySelectorAll('.sr').forEach((el) => el.classList.remove('sr'));
    };
  }, [pathname]);

  return null;
}
