'use client';

import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { TKey } from '@/lib/i18n';
import { useLang } from './LanguageProvider';
import Rise from './Rise';

/** Card colour (one for all six: the blue of the section titles' second line, #0b56a6) and the
 *  text colour that reads on it. */
type Colour = { c: string; ink: string };
const TITLE_BLUE: Colour = { c: '#0b56a6', ink: '#fff' };

const GAMES: { t: TKey; s: TKey; tag: 'int' | 'dis'; img: string; w: number; h: number; c: Colour }[] = [
  { t: 'g0t', s: 'g0s', tag: 'int', img: 'star', w: 720, h: 586, c: TITLE_BLUE },
  { t: 'g1t', s: 'g1s', tag: 'int', img: 'cross', w: 692, h: 667, c: TITLE_BLUE },
  { t: 'g2t', s: 'g2s', tag: 'int', img: 'crosslock', w: 726, h: 760, c: TITLE_BLUE },
  { t: 'g3t', s: 'g3s', tag: 'dis', img: 'oyun-tulkhuur', w: 760, h: 340, c: TITLE_BLUE },
  { t: 'g4t', s: 'g4s', tag: 'dis', img: 'bugj', w: 645, h: 700, c: TITLE_BLUE },
  { t: 'g5t', s: 'g5s', tag: 'int', img: 'snowflake', w: 720, h: 656, c: TITLE_BLUE },
];

/** Small line icon for the puzzle type, bottom-right of a card: a cross for interlocking puzzles,
 *  a looping cord for disentangling ones. */
function TypeIcon({ tag }: { tag: 'int' | 'dis' }) {
  return (
    <svg className="poster-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {tag === 'int' ? (
        <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z M9 9h6v6H9z" />
      ) : (
        <path d="M3 15c3 0 4-8 8-8s4 5 1 6-4-3-1-5 7-1 7 3-2 6-5 6" />
      )}
    </svg>
  );
}

/** 02: six traditional Mongolian puzzles as poster cards: a flat blue card with the name in big
 *  bold capitals and the description under it, the puzzle large in the middle, and the MindMaze logo
 *  and a puzzle-type icon at the foot. */
export default function Games() {
  const { t } = useLang();
  return (
    <section id="games" className="band">
      <div className="wrap">
        <Rise className="head" index={1}>
          <div>
            <p className="eyebrow">
              <i aria-hidden="true" />
              <span>{t('e3')}</span>
            </p>
            <h2>
              <span>{t('g_a')}</span> <em>{t('g_b')}</em>
            </h2>
          </div>
          <p className="lede">{t('g_l')}</p>
        </Rise>
        <div className="games">
          {GAMES.map((g, i) => (
            <Rise
              as="article"
              className="poster"
              index={2 + i}
              key={g.img}
              // every puzzle sits slightly raised except Uran beriin gogtsoo, which keeps its place
              style={{ '--c': g.c.c, '--ink': g.c.ink, ...(g.img === 'bugj' ? { '--lift': '0px' } : {}) } as CSSProperties}
            >
              <h3>{t(g.t)}</h3>
              <p className="poster-tag">{t(g.s)}</p>
              <div className="poster-art">
                <Image
                  src={`/img/${g.img}.webp`}
                  width={g.w}
                  height={g.h}
                  alt={`${t(g.t)}, ${t(g.s)}`}
                  sizes="(max-width: 639px) 44vw, (max-width: 1099px) 30vw, 220px"
                />
              </div>
              <div className="poster-foot">
                {/* the MindMaze logo as in the header: the icon and the "MIND MAZE" lettering */}
                <span className="poster-brand" aria-hidden="true">
                  <i className="poster-logo-icon" />
                  <i className="poster-logo-word" />
                </span>
                <span className="poster-type" title={t(g.tag === 'int' ? 'tag_int' : 'tag_dis')}>
                  <TypeIcon tag={g.tag} />
                  <span className="sr-only">{t(g.tag === 'int' ? 'tag_int' : 'tag_dis')}</span>
                </span>
              </div>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
}
