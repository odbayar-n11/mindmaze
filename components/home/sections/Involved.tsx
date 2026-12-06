import type { HomeVals } from '../HomePage';
import { requireLogin, type GatedAction } from '@/lib/auth';

// the three cards, in order: schools, students, partners
const GATED: GatedAction[] = ['workshop', 'chapter', 'partner'];

export default function Involved({ v }: { v: HomeVals }) {
  const { involve, t } = v;
  return (
    <section
      id="involved"
      style={{
        position: 'relative',
        background: 'var(--hm-bg)',
        padding: 'clamp(64px, 7vw, 112px) max(clamp(24px, 5vw, 64px), calc((100% - 1360px) / 2))',
      }}
    >
      <div
        className="sec-head"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '24px 64px',
        }}
      >
        <div style={{ minWidth: '0' }}>
          <div
            style={{ marginTop: '0', fontFamily: "'Instrument Serif', 'Noto Serif', Georgia, serif", fontSize: '26px' }}
          >
            {t.involvedEyebrow}
          </div>
          <h2
            style={{
              margin: '10px 0 0',
              fontFamily: "'Instrument Serif', 'Noto Serif', Georgia, serif",
              fontWeight: '400',
              fontSize: 'clamp(34px, 4vw, 56px)',
              lineHeight: '1.05',
              letterSpacing: '0.01em',
              textTransform: 'uppercase',
              color: 'var(--hm-navy)',
            }}
          >
            {t.involvedA} {t.involvedB}
          </h2>
        </div>
        <p className="sec-lead" style={{ margin: '0', flex: '0 1 440px', fontSize: '19px', lineHeight: '1.65', color: 'var(--hm-muted)' }}>
          {t.involvedLead}
        </p>
      </div>
      <div
        style={{
          marginTop: '56px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
          gap: '24px',
        }}
      >
        {involve?.map((g, i) => (
          <article key={i} className="inv-card">
            <p className="inv-name">
              <b>{g.title}</b>
              <small>{t.involvedEyebrow}</small>
            </p>
            <h3 className="inv-title">{g.text}</h3>
            <ul className="inv-tags">{g.points?.map((pt, j) => <li key={j}>{pt}</li>)}</ul>
            <div className="inv-foot">
              <div className="inv-where">
                <b>MindMaze</b>
                <small>{t.involvedWhere}</small>
              </div>
              <a
                href="#contact"
                className="inv-btn"
                onClick={(e) => {
                  if (!requireLogin(GATED[i] ?? 'workshop', '/#contact')) e.preventDefault(); // logged out: the log-in alert instead
                }}
              >
                {g.cta}
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
