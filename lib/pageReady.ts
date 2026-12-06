/**
 * Lets a page ask the page transition to keep the cover up a moment longer, e.g. while it
 * sets up WebGL, so the reveal never stutters. Pages that need nothing never call it.
 */
let gate: Promise<void> | null = null;

/** Call while mounting; call the returned function once the page is ready to be seen. */
export function holdReveal(): () => void {
  let release = () => {};
  const p = new Promise<void>((r) => (release = r));
  gate = p;
  return () => {
    release();
    if (gate === p) gate = null;
  };
}

/** Resolves when the page that just mounted is ready, or after `maxMs` at the latest. */
export function revealGate(maxMs: number): Promise<void> {
  if (!gate) return Promise.resolve();
  return Promise.race([gate, new Promise<void>((r) => setTimeout(r, maxMs))]);
}

/** Pictures each page paints as CSS backgrounds right away: fetched the moment its link is clicked. */
const PAGE_PICTURES: Record<string, (dark: boolean) => string[]> = {
  '/puzzles': (dark) => ['/img/hero-waves.jpg', dark ? '/img/bg-steppe-dunes-night.webp' : '/img/bg-steppe-dunes.webp'],
  '/puzzles/hologram': () => ['/img/bg-misty-hills.jpg'],
};

const loading = new Map<string, Promise<void>>();
function loadPicture(src: string): Promise<void> {
  let p = loading.get(src);
  if (!p) {
    const img = new Image();
    img.src = src;
    p = img.decode().catch(() => {});
    loading.set(src, p);
  }
  return p;
}

/** Starts downloading the pictures of the page at `path` (call when its link is clicked). */
export function warmPictures(path: string) {
  const dark = document.documentElement.dataset.theme === 'dark';
  PAGE_PICTURES[path]?.(dark).forEach(loadPicture);
}

/**
 * Waits until every CSS background picture of the new page (elements and their ::before/::after),
 * and every <img> on the first screen, has loaded and decoded, or `maxMs` at the latest, so the page
 * is revealed with its pictures already painted instead of a bare colour first.
 */
export function picturesReady(root: ParentNode, maxMs: number): Promise<void> {
  const srcs = new Set<string>();
  // computed values are always quoted, url("..."); matching the quotes keeps url(#id) inside inline SVGs out
  const re = /url\("((?:[^"\\]|\\.)*)"\)/g;
  root.querySelectorAll<HTMLElement>('*').forEach((el) => {
    for (const pseudo of [null, '::before', '::after']) {
      const bg = getComputedStyle(el, pseudo).backgroundImage;
      if (!bg || bg === 'none') continue;
      for (const m of bg.matchAll(re)) if (!m[1].startsWith('data:')) srcs.add(m[1]);
    }
  });
  const waits = [...srcs].map(loadPicture);
  const vh = window.innerHeight;
  root.querySelectorAll('img').forEach((img) => {
    const r = img.getBoundingClientRect();
    if (r.bottom > 0 && r.top < vh && r.width > 0) waits.push(img.decode().catch(() => {}));
  });
  return Promise.race([Promise.all(waits).then(() => {}), new Promise<void>((r) => setTimeout(r, maxMs))]);
}

/**
 * Resolves once the page-transition cover has fully lifted. The very first page load starts under the
 * loading cover too, so it starts pending; the page transition calls bootDone() when that cover lifts.
 */
let bootRelease = () => {};
let revealed: Promise<void> = new Promise<void>((r) => (bootRelease = r));
export function bootDone() {
  bootRelease();
}
export function whenRevealed(): Promise<void> {
  return revealed;
}
/** Called by the page transition when the cover goes up; call the returned function once it has lifted. */
export function coverUp(): () => void {
  let done = () => {};
  revealed = new Promise<void>((r) => (done = r));
  return () => done();
}
