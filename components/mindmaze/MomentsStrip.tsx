'use client';

import { getImageProps } from 'next/image';
import { useEffect, useRef, type CSSProperties } from 'react';
import type { TKey } from '@/lib/i18n';
import { prefersReducedMotion } from '@/lib/motion';
import { useLang } from './LanguageProvider';
import Rise from './Rise';

// 19 MindMaze session photos (all from the full-size originals), mixed so similar shots are apart,
// each with its own width / height so it keeps its original shape
const SHOTS: [number, number][] = [
  [16, 3 / 2], [9, 2 / 3], [1, 4 / 3], [10, 2 / 3], [3, 3 / 4], [18, 3 / 2], [11, 2 / 3], [5, 4 / 3],
  [14, 3 / 2], [7, 4 / 3], [12, 2 / 3], [15, 2 / 3], [2, 4 / 3], [20, 2 / 3], [6, 4 / 3], [17, 3 / 2],
  [4, 4 / 3], [19, 2 / 3], [8, 4 / 3],
];

const SPEED = 60; // px of arc per second while it drifts on its own
const JUMP = 3; // photos moved per arrow press
const SLICES = 14; // narrow upright strips per photo; each sits on the curve at its own angle, so the photo bends
/** furthest a slice may turn (radians) before it is hidden; well short of where it would reach the viewpoint */
const MAX_TURN = 1.1;

// optimised copies from the Next image service, one per photo (shared by all its strips)
const SRC = Object.fromEntries(
  SHOTS.map(([n, r]) => [n, getImageProps({ src: `/img/class-${n}.webp`, alt: '', width: Math.round(380 * r), height: 380, quality: 90 }).props.src]),
);

/**
 * "Moments from the classroom", between the hero and "Games our ancestors played": the title and
 * description, then colour photos wrapped around the inside of a curved wall (a real 3D cylinder;
 * every photo is cut into narrow upright strips placed along the arc, so the photos themselves bend,
 * and the ones at the edges come closer and look larger), drifting steadily to the left in an endless loop. The arrows on each side slide it
 * quickly by a few photos. With reduced motion it only moves when the arrows are used.
 */
export default function MomentsStrip() {
  const { t, lang } = useLang();
  const stage = useRef<HTMLUListElement>(null);
  const step = useRef(0); // average arc distance from one photo to the next (sets the arrow jump)
  const nudge = useRef(0); // arc distance still to cover quickly, from the arrows

  useEffect(() => {
    const ul = stage.current;
    if (!ul) return;
    const items = Array.from(ul.children) as HTMLElement[];
    const still = prefersReducedMotion();
    let raf = 0;
    let last = 0;
    let offset = 0;
    let visible = true;
    let radius = 1;
    let centres: number[] = [];
    let widths: number[] = []; // arc position of each photo's centre, from its own width
    let total = 0;
    const place = () => {
      for (let i = 0; i < items.length; i++) {
        let c = (centres[i] - offset) % total;
        if (c < -total / 2) c += total;
        if (c >= total / 2) c -= total;
        const li = items[i];
        if (Math.abs(c) / radius > 1.5) {
          li.style.visibility = 'hidden';
          continue;
        }
        li.style.visibility = '';
        const sw = widths[i] / SLICES;
        const strips = li.children as HTMLCollectionOf<HTMLElement>;
        for (let k = 0; k < strips.length; k++) {
          const a = (c - widths[i] / 2 + (k + 0.5) * sw) / radius;
          // a slice turned this far comes too close to the viewpoint and gets drawn huge and blank: hide it
          if (Math.abs(a) > MAX_TURN) {
            strips[k].style.visibility = 'hidden';
            continue;
          }
          strips[k].style.visibility = '';
          const x = radius * Math.sin(a);
          const z = radius * (1 - Math.cos(a));
          strips[k].style.transform = `translate3d(${x.toFixed(2)}px,0,${z.toFixed(2)}px) rotateY(${(-a).toFixed(4)}rad)`;
        }
      }
    };
    const measure = () => {
      if (!items.length) return;
      const gap = parseFloat(getComputedStyle(ul).getPropertyValue('--gap')) || 20;
      const h = ul.clientHeight;
      widths = SHOTS.map(([, r]) => h * r);
      let x = 0;
      centres = widths.map((w) => {
        const c = x + w / 2;
        x += w + gap;
        return c;
      });
      total = x;
      step.current = total / items.length;
      const vw = ul.clientWidth;
      radius = vw * 0.46;
      ul.style.perspective = `${Math.round(vw * 0.37)}px`;
      place();
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (!visible || !step.current) return;
      let move = still ? 0 : SPEED * dt;
      if (nudge.current) {
        if (Math.abs(nudge.current) < 0.5) {
          move += nudge.current;
          nudge.current = 0;
        } else {
          const part = nudge.current * Math.min(1, dt * 7); // eases out over about half a second
          move += part;
          nudge.current -= part;
        }
      }
      if (!move) return;
      offset += move;
      place();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ul);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(ul);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const jump = (dir: number) => {
    nudge.current += dir * step.current * JUMP;
  };
  const mn = lang === 'mn';

  return (
    <section id="moments" className="strip" aria-labelledby="moments-title">
      <div className="wrap">
        <Rise className="head" index={12}>
          <div>
            <p className="eyebrow">
              <i aria-hidden="true" />
              <span>{t('m_e')}</span>
            </p>
            <h2 id="moments-title">
              <span>{t('m_a')}</span> <em>{t('m_b')}</em>
            </h2>
          </div>
          <p className="lede">{t('m_l')}</p>
        </Rise>
      </div>
      {/* data-no-reveal: the site's scroll pop-up (ScrollReveal) must not hide or re-animate the moving wall */}
      <div className="strip-stage" data-no-reveal>
        <ul ref={stage} className="strip-track" aria-label={t('m_label')}>
          {SHOTS.map(([n, ratio]) => (
            <li
              key={n}
              className="strip-card"
              role="img"
              aria-label={t(`mp${n}` as TKey)}
              style={{ '--r': ratio, '--src': `url("${SRC[n]}")` } as CSSProperties}
            >
              {Array.from({ length: SLICES }, (_, k) => (
                <i key={k} style={{ '--k': k } as CSSProperties} />
              ))}
            </li>
          ))}
        </ul>
        <button type="button" className="strip-nav prev" onClick={() => jump(-1)} aria-label={mn ? 'Өмнөх зургууд' : 'Previous photos'}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <button type="button" className="strip-nav next" onClick={() => jump(1)} aria-label={mn ? 'Дараагийн зургууд' : 'Next photos'}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </section>
  );
}
