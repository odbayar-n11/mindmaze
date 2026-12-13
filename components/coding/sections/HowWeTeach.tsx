'use client';

import { useEffect, useRef, useState } from 'react';
import type { CodingVals } from '../CodingPage';
import { prefersReducedMotion } from '@/lib/motion';

/**
 * How we teach: five steps along a dotted line. When the row scrolls into view the steps play in
 * one after another: the number rises in, the red dot pops, a red run sweeps along the dots to the
 * next step and fades, then the title and text come up.
 */
export default function HowWeTeach({ v }: { v: CodingVals }) {
  const { steps, t } = v;
  const list = useRef<HTMLOListElement>(null);
  const [armed, setArmed] = useState(false); // hidden start state only once JS runs
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    if (prefersReducedMotion()) return;
    setArmed(true);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="how" className="sec">
      <div className="wrap">
        <h2 className="sec-title">{t.howTitle}</h2>
        <p className="how-lead">{t.howLead}</p>
        <ol ref={list} className={'steps' + (armed ? ' steps-anim' : '') + (shown ? ' is-in' : '')}>
          {steps.map((s, i) => (
            <li key={s.n} style={{ ['--i' as string]: i }}>
              <div className="step-n">{s.n}</div>
              <div aria-hidden="true" className="step-dots">
                <span />
              </div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
