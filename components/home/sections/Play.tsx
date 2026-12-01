import type { HomeVals } from '../HomePage';
import { PlayArt } from './PlayArt';

/** Between the cover and Part 01: "Puzzle Playground", three poster cards for the play pages
 *  (the hologram puzzle, which opens its own page, and two marked coming soon). No part number, so Parts 01-07 keep theirs. */
export default function Play({ v }: { v: HomeVals }) {
  const { playCards, t } = v;
  return (
    <section id="play" className="play">
      <div className="play-head">
        <h2 className="part-title play-title">
          <span aria-hidden="true" className="play-sq" />
          {t.playTitle}
        </h2>
        <p className="play-lead">{t.playLead}</p>
      </div>
      <div className="play-cards">
        {playCards.map((pc) => {
          const inner = (
            <>
              <div className="pl-top">
                {/* one line: long titles (the Mongolian ones) shrink to fit beside the mark */}
                <h3 style={{ fontSize: `${Math.min(9.6, 128 / pc.title.length)}cqw` }}>{pc.title}</h3>
                <img className="pl-mark" src="/media/2a247f25ddc10df30a8d898e98a8509a.png" alt="" aria-hidden="true" />
              </div>
              <p className="pl-meta">
                <b>{pc.href ? `${t.playNow} →` : t.comingSoon}</b>
              </p>
              <span className="pl-num" aria-hidden="true">
                {pc.n}
              </span>
              <PlayArt kind={pc.art} />
              <p className="pl-quote">
                {pc.quote}
                <br />
                MindMaze
              </p>
              <p className="pl-word" aria-hidden="true">
                {pc.word}
              </p>
            </>
          );
          return pc.href ? (
            <a key={pc.n} className="play-card" href={pc.href}>
              {inner}
            </a>
          ) : (
            <div key={pc.n} className="play-card is-soon" aria-disabled="true">
              {inner}
            </div>
          );
        })}
      </div>
    </section>
  );
}
