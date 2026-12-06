import { Anton, Inter, JetBrains_Mono, Oswald } from 'next/font/google';

// The coding page's original type (the "Coding 2" design): Anton capitals for titles and big numbers,
// Inter for text, JetBrains Mono for code. Mongolian needs cyrillic-ext for Ө and Ү.
const anton = Anton({ weight: '400', subsets: ['latin'] });
const oswald = Oswald({ weight: '700', subsets: ['latin', 'cyrillic', 'cyrillic-ext'] });
const inter = Inter({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  variable: '--font-inter',
});
const mono = JetBrains_Mono({ weight: ['400', '500'], subsets: ['latin', 'cyrillic'], variable: '--font-mono' });

/** class names that define --font-inter and --font-mono (set on the page root) */
export const fontVars = [inter.variable, mono.variable].join(' ');
export const heroFontVars = inter.variable;

// Anton has no Cyrillic. next/font lists an Arial-based fallback right after each family, which would
// catch those letters before Oswald, so the heading stack names the two real families only.
const family = (f: typeof anton) => f.style.fontFamily.split(',')[0];
export const heroHeadFont = [family(anton), family(oswald), 'Impact', 'sans-serif'].join(', ');
export const headFont = heroHeadFont;
