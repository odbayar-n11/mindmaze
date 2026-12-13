'use client';

import { useEffect, useState } from 'react';
import type { TKey } from '@/lib/i18n';
import { useInView } from '@/lib/useInView';
import { prefersReducedMotion } from '@/lib/motion';
import { useLang } from './LanguageProvider';
import Rise from './Rise';

const GLANCE: [TKey, TKey][] = [
  ['gk0', 'gv0'],
  ['gk1', 'gv1'],
  ['gk2', 'gv2'],
  ['gk3', 'gv3'],
  ['gk4', 'gv4'],
  ['gk5', 'gv5'],
];
const STATS: [number, TKey][] = [
  [78, 'st0'],
  [64, 'st1'],
  [91, 'st2'],
];

/** A percentage that counts up from 0 the first time it is on screen. */
function CountUp({ end }: { end: number }) {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.6 });
  const [value, setValue] = useState(end);

  useEffect(() => {
    if (!inView || prefersReducedMotion()) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1400);
      setValue(Math.round(end * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    tick(t0);
    return () => cancelAnimationFrame(raf);
  }, [inView, end]);

  return <b ref={ref}>{value}%</b>;
}

/** the small eight-spoke asterisk used as a mark on the cards */
function Spark() {
  return (
    <svg className="edu-spark" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 1.5v21M1.5 12h21M4.6 4.6l14.8 14.8M19.4 4.6L4.6 19.4" />
    </svg>
  );
}

/** an arrow in a rounded outline, as on poster-style cards */
function ArrowPill() {
  return (
    <svg className="edu-arrow" viewBox="0 0 44 24" aria-hidden="true">
      <rect x="1" y="1" width="42" height="22" rx="11" />
      <path d="M12 12h19M25 6.5l6 5.5-6 5.5" />
    </svg>
  );
}

/** MindMaze EDU: how a program works, at a glance, and early results. */
export default function Edu() {
  const { t } = useLang();
  return (
    <section id="edu" className="band" aria-labelledby="edu-title">
      <div className="wrap">
        <div className="edu-head">
          <Rise index={13}>
            <p className="edu-kicker">{t('edu_k')}</p>
            <h2 id="edu-title">
              {t('edu_a')} <em>{t('edu_b')}</em>
            </h2>
            <p className="edu-intro">{t('edu_i')}</p>
          </Rise>
        </div>
        <div className="edu-body">
          <Rise index={14} className="edu-card glance-card">
            <div className="edu-top" aria-hidden="true">
              <span className="edu-tag">{"[ MindMaze\n  EDU ]"}</span>
              <Spark />
            </div>
            <h3 className="edu-h">{t('edu_g')}</h3>
            <table className="glance">
              <tbody>
                {GLANCE.map(([k, v]) => (
                  <tr key={k}>
                    <th scope="row">
                      <span className="edu-pill">{t(k)}</span>
                    </th>
                    <td>{t(v)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="edu-foot" aria-hidden="true">
              <ArrowPill />
            </div>
          </Rise>
          <Rise index={15} className="edu-card impact-card">
            <div className="edu-top" aria-hidden="true">
              <span className="edu-tag">{"[ MindMaze\n  EDU ]"}</span>
              <ArrowPill />
            </div>
            <h3 className="edu-h">{t('edu_s')}</h3>
            <div className="stats">
              {STATS.map(([n, label]) => (
                <div key={n}>
                  <CountUp end={n} />
                  <span>{t(label)}</span>
                </div>
              ))}
            </div>
            <div className="edu-foot">
              <Spark />
              <p className="edu-note">{t('edu_n')}</p>
            </div>
          </Rise>
        </div>
      </div>
    </section>
  );
}
