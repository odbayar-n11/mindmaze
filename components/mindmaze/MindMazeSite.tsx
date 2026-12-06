import { Instrument_Serif } from 'next/font/google';
import { LanguageProvider } from './LanguageProvider';
import SiteRoot from './SiteRoot';
import MongolianPattern from './MongolianPattern';
import Header from './Header';
import Hero from './Hero';
import HorseBg from './HorseBg';
import Games from './Games';
import Schools from './Schools';
import MomentsStrip from './MomentsStrip';
import Edu from './Edu';
import Impact from './Impact';
import Footer from './Footer';
import './mindmaze.css';
import './mindmaze-poppins.css'; // trial: Poppins titles + centred section heads, like the homepage (delete to undo)

// one typeface for headings and text, as on the homepage: Instrument Serif, exposed as --body
// (mindmaze.css points --display at it too). It has no Cyrillic, so the Mongolian text falls back
// to Georgia exactly as in the prototype (the size-adjusted Times fallback next/font would
// generate is wider and overflows small phones).
const body = Instrument_Serif({
  weight: '400',
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--body',
  display: 'swap',
  fallback: ['Noto Serif', 'Georgia', 'Times New Roman', 'serif'], // Noto: the Mongolian letters
  adjustFontFallback: false,
});

/** The MindMaze puzzle site, section by section, in page order. */
export default function MindMazeSite() {
  return (
    <LanguageProvider>
      <SiteRoot className={body.variable}>
        <MongolianPattern />
        <Header />
        <main>
          <Hero />
          {/* 02-06 share one pinned horse painting (.horse-zone in mindmaze.css) */}
          <div className="horse-zone">
            <div className="horse-track" aria-hidden="true">
              <HorseBg />
              <div className="horse-fade" />
            </div>
            <MomentsStrip />
            <Schools />
            <Games />
            <Edu />
            <Impact />
          </div>
        </main>
        <Footer />
      </SiteRoot>
    </LanguageProvider>
  );
}
