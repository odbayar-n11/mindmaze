import type { CodingVals } from '../CodingPage';

/**
 * Our teachers: the name and, under it, "— role" at the top left of each column, the cut-out portrait
 * below (fading out at the bottom), then a short, indented bio.
 */
export default function Teachers({ v }: { v: CodingVals }) {
  const { teachers, t } = v;
  return (
    <section id="teachers" className="sec teach">
      <div className="wrap">
        <h2 className="sec-title">{t.teachT}</h2>
        <ul className="teach-list">
          {teachers.map((p) => (
            <li key={p.full}>
              <div className="teach-head">
                <h3>{p.full}</h3>
                <p className="teach-role">
                  <span aria-hidden="true">— </span>
                  {p.role}
                </p>
              </div>
              <div className="teach-pic">
                <img src={p.img} alt={p.full} loading="lazy" />
              </div>
              <p className="teach-bio">{p.bio}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
