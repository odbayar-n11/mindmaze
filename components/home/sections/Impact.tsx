import type { HomeVals } from '../HomePage';

export default function Impact({ v }: { v: HomeVals }) {
  const {
    cardImg,
    cardImgPos,
    cardPos,
    cardRegion,
    cardSchools,
    showCard,
    mqNextA,
    mqPauseA,
    mqPlayA,
    programs,
    provinces,
    schoolPins,
    ubDot,
    setTrackA,
    stats,
    success,
    t,
  } = v;
  return (
    <section
      id="impact"
      style={{
        position: 'relative',
        background: 'var(--hm-bg)',
        padding: 'clamp(48px, 5vw, 80px) 0',
        overflow: 'visible', // lets the photo strip reach the screen edges; the page wrapper clips sideways
      }}
    >
      <div
        className="sec-head"
        style={{
          padding: '0 max(clamp(24px, 5vw, 64px), calc((100% - 1360px) / 2))',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '20px 48px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
            <h2
              style={{
                margin: '0 0 0 clamp(14px, 2vw, 28px)',
                fontFamily: "'Instrument Serif', 'Noto Serif', Georgia, serif",
                fontWeight: '400',
                fontSize: 'clamp(34px, 4vw, 56px)',
                lineHeight: '1.05',
                letterSpacing: '0.01em',
                textTransform: 'uppercase',
                color: 'var(--hm-navy)',
              }}
            >
              {t.impactTitle}
            </h2>
          </div>
        </div>
        <p className="sec-lead" style={{ margin: '0', fontSize: '19px', lineHeight: '1.6', color: 'var(--hm-muted)' }}>
          {t.programsLead}
        </p>
      </div>
      {/* full screen width: pulled out past the page inset on both sides */}
      <div
        style={{
          marginTop: '28px',
          marginLeft: 'calc(-1 * var(--inset))',
          marginRight: 'calc(-1 * var(--inset))',
          position: 'relative',
        }}
      >
        <div
          className="marquee"
          aria-label="Photos from MindMaze puzzle sessions"
          onMouseEnter={mqPauseA}
          onMouseLeave={mqPlayA}
          style={{ position: 'relative', overflow: 'hidden' }}
        >
          <div ref={setTrackA} style={{ display: 'flex', width: 'max-content', willChange: 'transform' }}>
            {success?.map((item, i) => (
              <figure
                key={i}
                className="card"
                style={{ margin: '0', paddingRight: '16px', flex: '0 0 auto' }}
              >
                <div style={{ overflow: 'hidden', background: 'var(--hm-card)' }}>
                  <img
                    className="zoom"
                    src={item.img}
                    alt={item.alt}
                    loading="eager"
                    style={{ display: 'block', height: 'clamp(240px, 26vw, 380px)', width: 'auto', aspectRatio: `${parseInt(item.w, 10)} / 380`, objectFit: 'cover' }}
                  />
                </div>
              </figure>
            ))}
          </div>
        </div>
        <button
          type="button"
          className="mq-next"
          aria-label="Show the next photos"
          onClick={mqNextA}
          style={{ top: '16px', right: 'calc(var(--inset) + max(clamp(24px, 5vw, 64px), calc((100% - 2 * var(--inset) - 1360px) / 2)))' }}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>
      <div
        id="where"
        style={{
          marginTop: 'clamp(96px, 10vw, 160px)', /* room between the photo strip and the list */
          padding: '0 max(clamp(24px, 5vw, 64px), calc((100% - 1360px) / 2))',
        }}
      >
        <div
          id="programs"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '32px 72px', alignItems: 'flex-start' }}
        >
          {/* the two programmes side by side, each a column: number, title, text (and the school tags) */}
          <div
            style={{
              flex: '1 1 100%',
              minWidth: '0',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
              gap: '0 clamp(32px, 5vw, 72px)',
              borderTop: '1px solid var(--hm-rule)',
            }}
          >
            {programs?.map((item, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  padding: '26px 0',
                  borderBottom: '1px solid var(--hm-rule)',
                }}
              >
                <div
                  style={{
                    fontWeight: '700',
                    fontSize: '44px',
                    lineHeight: '0.9',
                    color: '#e2574c', // the Log in button's coral
                  }}
                >
                  {item.n}
                </div>
                <div style={{ flex: '1', minWidth: '0' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 14px' }}>
                    <h3
                      style={{
                        margin: '0',
                        fontFamily: "'Instrument Serif', 'Noto Serif', Georgia, serif",
                        fontSize: '22px',
                        fontWeight: '400',
                        letterSpacing: '0.02em',
                        textTransform: 'uppercase',
                      }}
                    >
                      {item.title}
                    </h3>
                  </div>
                  <p style={{ margin: '8px 0 0', fontSize: '18px', lineHeight: '1.6', color: 'var(--hm-muted)' }}>
                    {item.text}
                  </p>
                  {/* the headline numbers, under the classroom sessions they count */}
                  {!item.hasSchools && stats?.length ? (
                    <ul
                      style={{
                        margin: '22px 0 0',
                        padding: '0',
                        listStyle: 'none',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '24px clamp(36px, 5vw, 72px)',
                      }}
                    >
                      {stats.map((st, k) => (
                        <li key={k}>
                          <span
                            aria-hidden="true"
                            style={{
                              display: 'block',
                              width: '40px',
                              height: '8px',
                              // the cream bar was drawn for the dark photo; on the page it is navy
                              background: st.sq === '#F3EFE6' ? 'var(--hm-navy)' : st.sq,
                            }}
                          />
                          <div
                            style={{
                              marginTop: '12px',
                              fontWeight: '700',
                              fontSize: 'clamp(56px, 6vw, 84px)',
                              lineHeight: '1',
                              letterSpacing: '-0.02em',
                              color: 'var(--hm-title)',
                            }}
                          >
                            {st.num}
                          </div>
                          <div
                            style={{
                              marginTop: '10px',
                              fontSize: '16px',
                              fontWeight: '500',
                              letterSpacing: '0.2em',
                              textTransform: 'uppercase',
                              color: 'var(--hm-muted)',
                            }}
                          >
                            {st.label}
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {item.hasSchools ? (
                    <ul
                      style={{
                        margin: '16px 0 0',
                        padding: '0',
                        listStyle: 'none',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '8px',
                      }}
                    >
                      {item.schools?.map((s, j) => (
                        <li
                          key={j}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            border: '1px solid var(--hm-ink)',
                            padding: '8px 12px',
                            fontSize: '15px',
                            fontWeight: '500',
                          }}
                        >
                          <span style={{ width: '8px', height: '8px', background: 'var(--hm-navy)' }} />
                          {s}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div
          style={{
            marginTop: 'clamp(64px, 7vw, 112px)', /* room between the programme list and the map */
            paddingTop: '36px',
            borderTop: '1px solid var(--hm-ink)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '32px 56px',
            position: 'relative',
          }}
        >
          <div
            aria-hidden="true"
            style={{
              writingMode: 'vertical-rl',
              fontWeight: '600',
              fontSize: '18px',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              alignSelf: 'flex-end',
            }}
          >
            Mongolia
          </div>
          <div style={{ flex: '1 1 600px', minWidth: '0' }}>
            <figure style={{ margin: '0', position: 'relative', width: '100%' }}>
              <div style={{ position: 'relative', width: '100%', aspectRatio: '1300 / 614' }}>
                <img
                  className="map-img map-faded"
                  src="/media/755601d532d87e5f8e850f759c68f6c6.png"
                  alt="Map of Mongolia's aimags, with Töv aimag and Ulaanbaatar marked"
                  style={{ display: 'block', width: '100%', height: 'auto' }}
                />
                <div aria-hidden="true" style={{ position: 'absolute', inset: '0', pointerEvents: 'none' }}>
                  {provinces?.filter((pv) => pv.hasLabel).map((pv, i) => (
                    <span
                      key={i}
                      style={{
                        position: 'absolute',
                        left: `${pv.lxPct}%`,
                        top: `${pv.lyPct}%`,
                        transform: 'translate(-50%, -50%)',
                        whiteSpace: 'nowrap',
                        fontFamily: "'Instrument Serif', 'Noto Serif', Georgia, serif",
                        fontSize: 'clamp(8px, 1.04vw, 16px)',
                        lineHeight: '1',
                        color: 'var(--hm-map)',
                        opacity: pv.reached ? 1 : 0.6,
                        fontWeight: pv.reached ? '700' : '400',
                      }}
                    >
                      {pv.label}
                    </span>
                  ))}
                </div>
                <svg
                  viewBox="0 0 1300 614"
                  preserveAspectRatio="none"
                  role="group"
                  aria-label="Map of Mongolia — hover a province"
                  style={{
                    position: 'absolute',
                    inset: '0',
                    width: '100%',
                    height: '100%',
                    overflow: 'visible',
                  }}
                >
                  {/* hide the map picture's own Ulaanbaatar dot (painted in the page colour, under the shapes) */}
                  {ubDot ? <circle cx={ubDot[0]} cy={ubDot[1]} r={ubDot[2]} fill="var(--hm-bg)" pointerEvents="none" /> : null}
                  {provinces?.map((pv) => (
                    <path
                      key={pv.name}
                      d={pv.d}
                      fill={pv.on ? pv.fill : 'rgba(0,0,0,0)'}
                      /* reached aimags: a bold outline over the faded map picture; the rest ignore the mouse */
                      stroke={pv.reached ? 'var(--hm-map)' : 'none'}
                      strokeWidth={pv.reached ? 2.2 : 0}
                      pointerEvents={pv.reached ? 'visiblePainted' : 'none'}
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                      onMouseEnter={pv.enter}
                      onMouseLeave={pv.leave}
                      onClick={pv.click}
                      style={{ cursor: pv.cursor, transition: 'fill .15s ease' }}
                    >
                    </path>
                  ))}
                  {/* the hovered aimag's outline, on top of every shape; it ignores the mouse so a small aimag
                      inside it (Ulaanbaatar in Töv, Orkhon in Bulgan) can still be hovered */}
                  {provinces
                    ?.filter((pv) => pv.on)
                    .map((pv) => (
                      <path
                        key={'hl-' + pv.name}
                        d={pv.d}
                        fill="none"
                        stroke={pv.stroke}
                        strokeWidth={pv.sw}
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                        pointerEvents="none"
                      />
                    ))}
                  {/* a dot for each partner school; hover passes through to the aimag underneath */}
                  {/* radar: two rings keep spreading out from each school and fading */}
                  {schoolPins?.map((pin, i) => (
                    <g key={'radar' + i} className="school-radar" pointerEvents="none" style={{ ['--d' as string]: `${(i % 4) * -1.5}s` }}>
                      <circle cx={pin.x} cy={pin.y} r="5" vectorEffect="non-scaling-stroke" />
                      <circle cx={pin.x} cy={pin.y} r="5" vectorEffect="non-scaling-stroke" />
                    </g>
                  ))}
                  {schoolPins?.map((pin, i) => (
                    <circle key={'pin' + i} cx={pin.x} cy={pin.y} r="5" fill="#E2574C" stroke="#fff" strokeWidth="1.5" pointerEvents="none" />
                  ))}
                </svg>
                {/* hover card: the aimag's name and its partner schools, with a photo on the right (empty for now) */}
                {showCard ? (
                  <aside className="aimag-card" aria-live="polite" style={cardPos}>
                    <div className="aimag-card-text">
                      <h4>{cardRegion}</h4>
                      <ul>
                        {cardSchools?.map((sc, i) => (
                          <li key={i}>{sc}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="aimag-card-pic">{cardImg ? <img src={cardImg} alt="" style={{ objectPosition: cardImgPos }} /> : null}</div>
                  </aside>
                ) : null}
              </div>
              <div className="map-cap">
                <div style={{ fontFamily: "'Instrument Serif', 'Noto Serif', Georgia, serif", fontSize: '24px' }}>
                  {t.cardEyebrow}
                </div>
                <p style={{ margin: '10px 0 0', fontSize: '18px', lineHeight: '1.6', color: 'var(--hm-muted)' }}>
                  {t.cardHint}
                </p>
              </div>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
