import type { HomeVals } from '../HomePage';
import { PartLabel } from './PartLabel';

/** Part 02 · Why we started: lead, quote + three beats, then the blinking eye. */
export default function Story({ v }: { v: HomeVals }) {
  const { setEyeEl, storyBeats, t } = v;
  return (
    <section id="story" className="story">
      <div className="story-head">
        <PartLabel title={t.storyTitle} />
        <p className="story-lead">{t.storyLead}</p>
      </div>
      <div className="story-row">
        {/* the three beats as a process flow: three white cards on one line, joined by arrows */}
        <ol className="story-beats">
          {storyBeats.map((sb, i) => (
            <li key={i} className="beat-card" data-beat={i}>
              <h3>{sb.title}</h3>
              <p>{sb.text}</p>
            </li>
          ))}
        </ol>
        {/* underneath: the quote as a testimonial card — quote marks on the left and who said it on the right
            along the top, the quote, then a link on */}
        <blockquote className="story-quote">
          <div className="sq-top">
            {/* a bold pair of opening quote marks */}
            <svg className="sq-mark" viewBox="0 0 48 36" aria-hidden="true">
              <path d="M0 36V22.5C0 9.6 6.4 2.2 19.2 0l1.9 5.2C14.6 7.3 11.4 11 11 16.6h9.4V36H0Zm26.9 0V22.5C26.9 9.6 33.3 2.2 46.1 0L48 5.2c-6.5 2.1-9.7 5.8-10.1 11.4h9.4V36H26.9Z" />
            </svg>
            <span className="sq-author">{t.storyQuoteBy}</span>
          </div>
          <p>“{t.storyQuote}”</p>
          <footer className="sq-foot">
            <a className="sq-link" href="#our-programs">
              {t.storyQuoteLink} <span aria-hidden="true">→</span>
            </a>
          </footer>
        </blockquote>
      </div>
      <div className="story-eye">
        <svg
          ref={setEyeEl}
          viewBox="0 0 1000 530"
          role="img"
          aria-label="An engraved eye that blinks, with a watercolor wooden burr puzzle turning as its pupil"
          style={{
            display: 'block',
            width: '100%',
            height: 'auto',
            overflow: 'visible',
          }}
        >
          <defs>
            <clipPath id="eye-open">
              <path data-eye="clip" d="M90,320 Q500,-50.0 910,320 Q500,570.0 90,320 Z" />
            </clipPath>
            <filter id="eye-ink" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.9"
                numOctaves="1"
                seed="3"
                result="g"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="g"
                scale="1.6"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
          <g clipPath="url(#eye-open)">
            <g data-eye="draw">
              <rect x="60" y="0" width="880" height="640" fill="#F5F6F8" />
              <g data-eye="sprite">
                <image
                  href="/media/f4b8938412b792aa99d3403957faab10.webp"
                  x="353"
                  y="151"
                  width="294"
                  height="294"
                  aria-label="Watercolor wooden burr puzzle"
                />
              </g>
            </g>
            <path
              data-eye="shadow"
              d="M90,320 Q500,-50.0 910,320"
              fill="none"
              stroke="#0B1528"
              strokeWidth="26"
              opacity="0.35"
            />
          </g>
          <g filter="url(#eye-ink)">
            <path
              data-eye="upper"
              d="M90,320 Q500,-50.0 910,320"
              fill="none"
              stroke="#072039"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              data-eye="lower"
              d="M90,320 Q500,570.0 910,320"
              fill="none"
              stroke="#072039"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              data-eye="lash"
              d=""
              fill="none"
              stroke="#072039"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              data-eye="lowlash"
              d=""
              fill="none"
              stroke="#072039"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.8"
            />
          </g>
          <path d="M90,320 L60,316" stroke="#E2574C" strokeWidth="5" strokeLinecap="round" />
        </svg>
      </div>
    </section>
  );
}

