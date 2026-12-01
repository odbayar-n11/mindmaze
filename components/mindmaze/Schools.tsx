'use client';

import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { TKey } from '@/lib/i18n';
import { useLang } from './LanguageProvider';
import Rise from './Rise';

// name and place in English / Mongolian; tilt, drop (how much lower it hangs) and string length per card
const SCHOOLS = [
  {
    img: 'school-21', h: 800, alt: 'Students working on wooden puzzles at 21st Secondary School of Ulaanbaatar',
    en: ['21st Secondary School', 'Ulaanbaatar'], mn: ['21-р сургууль', 'Улаанбаатар хот'],
    tilt: '-3deg', drop: '0px', wire: 12,
  },
  {
    img: 'school-24', h: 800, alt: 'Students working on wooden puzzles at 24th Secondary School of Ulaanbaatar',
    en: ['24th Secondary School', 'Ulaanbaatar'], mn: ['24-р сургууль', 'Улаанбаатар хот'],
    tilt: '2.5deg', drop: '34px', wire: 16,
  },
  {
    img: 'school-uvs1', h: 900, alt: 'Students working on wooden puzzles at 1st Secondary School of Uvurkhangai',
    en: ['1st Secondary School', 'Uvurkhangai'], mn: ['1-р сургууль', 'Өвөрхангай аймаг'],
    tilt: '-1.5deg', drop: '14px', wire: 12,
  },
];
const NEXT: TKey[] = ['ns0', 'ns1', 'ns2', 'ns3', 'ns4', 'ns5', 'ns6', 'ns7', 'ns8'];

/** 03: the schools that use the curriculum, and the next partner schools. */
export default function Schools() {
  const { t, lang } = useLang();
  const mn = lang === 'mn';
  return (
    <section id="schools" className="band alt">
      <div className="wrap">
        <Rise className="head" index={8}>
          <div>
            <p className="eyebrow">
              <i aria-hidden="true" />
              <span>{t('e4')}</span>
            </p>
            <h2>
              <span>{t('h4a')}</span> <em>{t('h4b')}</em>
            </h2>
          </div>
        </Rise>
        {/* the three schools hang from a wire like cards on a line */}
        <div className="schools">
          <svg className="schools-wire" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 6 Q50 26 100 6" vectorEffect="non-scaling-stroke" />
          </svg>
          {SCHOOLS.map((s, i) => {
            const [name, place] = mn ? s.mn : s.en;
            return (
              <Rise
                as="figure"
                className="school"
                index={9 + i}
                key={s.img}
                style={{ '--tilt': s.tilt, '--drop': s.drop, '--wire': `${s.wire}px` } as CSSProperties}
              >
                <span className="school-clip" aria-hidden="true" />
                <p className="school-meta" aria-hidden="true">
                  <span>{mn ? 'Түнш сургууль' : 'Partner school'}</span>
                  <span>#0{i + 1}</span>
                </p>
                <Image src={`/img/${s.img}.webp`} width={1200} height={s.h} alt={s.alt} sizes="(max-width: 860px) 100vw, 400px" quality={90} />
                <figcaption>
                  <strong>{name}</strong>
                  <span>{place}</span>
                </figcaption>
              </Rise>
            );
          })}
        </div>
        <h3 className="next-h">{t('ns_h')}</h3>
        {/* the partner schools as tickets: a coloured paper slip with the name, and a torn-off stub */}
        <ul className="next-schools">
          {NEXT.map((k, i) => (
            <li key={k}>
              <span className="ticket-name">{t(k)}</span>
              <span className="ticket-stub" aria-hidden="true">
                <small>No.</small>
                <b>{String(i + 1).padStart(2, '0')}</b>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
