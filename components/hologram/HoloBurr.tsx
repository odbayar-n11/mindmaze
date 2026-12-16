'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { recordPlay } from '@/lib/auth';
import { getLang, pick } from '@/lib/lang';
import { BONES, HandSet, loadTracker, releaseTracker, type Tracker } from './hands';
import { HoloBurrScene, type HudState, type Pointer } from './holoScene';
import { Icon, type IconName } from './icons';
import './holo.css';

type Mode = 'intro' | 'loading' | 'camera' | 'mouse';

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/**
 * /puzzles/hologram: solve a six-piece burr in the air with your hands. The camera picture fills
 * the screen (mirrored, dimmed), a hologram burr floats over it, and MediaPipe hand tracking turns a
 * thumb-and-index pinch into a grab. Works with the mouse too (press = pinch, wheel = zoom).
 */
export default function HoloBurr() {
  const [mode, setMode] = useState<Mode>('intro');
  const [error, setError] = useState('');
  const [hud, setHud] = useState<HudState | null>(null);
  const [clock, setClock] = useState(0);
  const [hands, setHands] = useState(0);
  const [trackerReady, setTrackerReady] = useState(false);
  const t = pick(getLang());

  const video = useRef<HTMLVideoElement>(null);
  const gl = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const scene = useRef<HoloBurrScene | null>(null);
  const tracker = useRef<Tracker | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const mouse = useRef<Pointer | null>(null);
  const started = useRef<number | null>(null);
  const finished = useRef<number | null>(null);

  // the 3D scene and the frame loop live for the whole page
  useEffect(() => {
    const canvas = gl.current;
    const ov = overlay.current;
    if (!canvas || !ov) return;
    let holo: HoloBurrScene;
    try {
      holo = new HoloBurrScene(canvas);
    } catch {
      setError('webgl');
      return;
    }
    scene.current = holo;
    // development only: handles for testing the scene and the hand tracker from the console
    if (process.env.NODE_ENV !== 'production') Object.assign(window, { __holo: holo, __loadTracker: loadTracker });
    const ctx = ov.getContext('2d')!;
    const set = new HandSet();
    let w = 0;
    let h = 0;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      holo.resize(w, h);
      const dpr = Math.min(window.devicePixelRatio, 2);
      ov.width = w * dpr;
      ov.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // camera picture → screen pixels: the video is drawn mirrored and cropped to cover the screen
    const toScreen = (x: number, y: number) => {
      const v = video.current!;
      const vw = v.videoWidth || 1280;
      const vh = v.videoHeight || 720;
      const s = Math.max(w / vw, h / vh);
      const dw = vw * s;
      const dh = vh * s;
      return { x: (w - dw) / 2 + (1 - x) * dw, y: (h - dh) / 2 + y * dh };
    };

    let raf = 0;
    let last = performance.now();
    let hudTick = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const v = video.current;
      if (tracker.current && v) set.update(tracker.current.detect(v, now), toScreen, now);
      else set.hands = [];
      const ptrs: Pointer[] = set.hands.map((hd) => ({ id: hd.id, x: hd.x, y: hd.y, pinch: hd.pinch }));
      if (mouse.current) ptrs.push(mouse.current);
      holo.setPointers(ptrs);
      holo.update(dt);

      // the hands, drawn as thin outlines in the page's blue, with a ring where the fingers pinch
      const dark = false; // this page is always light, whatever the site's theme
      const rgb = dark ? '90, 162, 240' : '11, 86, 166';
      const col = (a: number) => `rgba(${rgb}, ${a})`;
      holo.setTheme(dark);
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';
      for (const hd of set.hands) {
        ctx.strokeStyle = col(0.45);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (const [a, b] of BONES) {
          ctx.moveTo(hd.pts[a].x, hd.pts[a].y);
          ctx.lineTo(hd.pts[b].x, hd.pts[b].y);
        }
        ctx.stroke();
        ctx.fillStyle = col(0.9);
        for (const k of [4, 8, 12, 16, 20]) {
          ctx.beginPath();
          ctx.arc(hd.pts[k].x, hd.pts[k].y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const rings = [...set.hands.map((hd) => ({ x: hd.x, y: hd.y, pinch: hd.pinch, c: hd.closeness })), ...(mouse.current ? [{ ...mouse.current, c: mouse.current.pinch ? 1 : 0 }] : [])];
      for (const r of rings) {
        const rad = 20 - r.c * 6;
        ctx.strokeStyle = r.pinch ? col(1) : col(0.6);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(r.x, r.y, rad + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * r.c);
        ctx.stroke();
        ctx.fillStyle = r.pinch ? col(0.95) : col(0.4);
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.pinch ? 6 : 3, 0, Math.PI * 2);
        ctx.fill();
      }
      // two hands zooming: a dashed line between them with the zoom level in the middle
      if (holo.hud.zooming) {
        const pinched = rings.filter((r) => r.pinch);
        if (pinched.length >= 2) {
          const [a, b] = pinched;
          ctx.setLineDash([6, 6]);
          ctx.strokeStyle = col(0.75);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.setLineDash([]);
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;
          const label = `⤢ ${Math.round(holo.hud.scale * 100)}%`;
          ctx.font = "600 15px 'Instrument Serif', 'Noto Serif', Georgia, serif";
          const tw = ctx.measureText(label).width + 20;
          ctx.fillStyle = dark ? 'rgba(13, 19, 36, 0.9)' : 'rgba(255, 255, 255, 0.92)';
          ctx.beginPath();
          ctx.rect(mx - tw / 2, my - 30, tw, 24);
          ctx.fill();
          ctx.fillStyle = col(1);
          ctx.textAlign = 'center';
          ctx.fillText(label, mx, my - 13);
          ctx.textAlign = 'start';
        }
      }

      // timer: from the first grab until solved
      const s = holo.hud;
      if (started.current === null && (s.carrying || s.moves > 0)) {
        started.current = now;
        recordPlay();
      }
      if (s.solved && finished.current === null && started.current !== null) finished.current = now;
      if (!s.solved) finished.current = null;
      if (now - hudTick > 100) {
        hudTick = now;
        setHud({ ...s });
        setHands(set.hands.length);
        if (started.current !== null) setClock(((finished.current ?? now) - started.current) / 1000);
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      holo.dispose();
      scene.current = null;
      tracker.current = null;
      releaseTracker();
      stream.current?.getTracks().forEach((tr) => tr.stop());
    };
  }, []);

  // start fetching the hand model while the visitor reads the intro, not after they allow the camera
  useEffect(() => {
    const id = setTimeout(() => void loadTracker().catch(() => {}), 300);
    return () => clearTimeout(id);
  }, []);

  const startCamera = useCallback(async () => {
    setMode('loading');
    setError('');
    const pending = loadTracker(); // usually already loaded or well on its way
    pending.catch(() => {});
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      stream.current = media;
      const v = video.current!;
      v.srcObject = media;
      await v.play();
      mouse.current = null; // from here on only the hands move the puzzle
      setMode('camera'); // show the picture right away; the hands join in once the model is ready
      setTrackerReady(false);
      tracker.current = await pending;
      setTrackerReady(true);
    } catch (e) {
      stream.current?.getTracks().forEach((tr) => tr.stop());
      stream.current = null;
      const name = (e as DOMException)?.name;
      setError(name === 'NotAllowedError' ? 'denied' : name === 'NotFoundError' ? 'nocam' : 'load');
      setMode('intro');
    }
  }, []);

  const [level, setLevel] = useState(0);
  const clearClock = () => {
    started.current = null;
    finished.current = null;
    setClock(0);
  };
  const restart = () => {
    scene.current?.restart();
    clearClock();
  };
  const pickLevel = (i: number) => {
    setLevel(i);
    scene.current?.setLevel(i);
    clearClock();
  };

  // the mouse (or a finger on a touch screen) works as one hand: press = pinch. While the camera is on, the
  // hands are the only pointers: a mouse resting on the puzzle would otherwise grab or turn it mid-pinch.
  const onPointer = (e: React.PointerEvent, pinch?: boolean) => {
    if (mode !== 'mouse') return;
    const down = pinch ?? mouse.current?.pinch ?? false;
    mouse.current = { id: 'mouse', x: e.clientX, y: e.clientY, pinch: down };
  };

  // the hint's colour and icon follow what is happening (pill tones in holo.css)
  const [tone, toneIcon]: [string, IconName] = !hud
    ? ['info', 'pointer']
    : hud.solved || hud.canPull
      ? ['success', 'check']
      : hud.stuck
        ? ['fail', 'fail']
        : hud.carrying
          ? ['review', 'move']
          : hud.zooming
            ? ['progress', 'zoom']
            : mode === 'camera' && !trackerReady
              ? ['progress', 'progress']
              : mode === 'camera' && hands === 0
                ? ['pending', 'warn']
                : ['info', 'pointer'];

  const status = !hud
    ? ''
    : hud.solved
      ? t(`Solved in ${fmt(clock)}. Nicely done.`, `${fmt(clock)}-д тайллаа. Гайхалтай!`)
      : hud.canPull
        ? t('It’s free: keep pulling to take it out', 'Чөлөөтэй байна: цааш татаж гаргаарай')
        : hud.stuck
          ? t('Blocked this way: try another direction or another piece', 'Энэ чиглэлд түгжээтэй: өөр чиглэл эсвэл өөр хэсэг оролдоорой')
          : hud.carrying
            ? t('Slide it until it stops, then let go', 'Зогстол нь гулсуулаад тавиарай')
            : hud.zooming
            ? t('Move your hands apart to zoom, together to shrink', 'Гараа холдуулж томруулна, ойртуулж жижигрүүлнэ')
            : mode === 'camera' && !trackerReady
              ? t('Getting hand tracking ready…', 'Гар таних системийг бэлдэж байна…')
            : mode === 'camera' && hands === 0
              ? t('Raise your hands in front of the camera', 'Гараа камерын өмнө өргөөрэй')
              : mode === 'camera'
                ? t('Pinch a piece and move your hand to slide it · pinch the air to turn · two hands to zoom', 'Хэсгийг чимхээд гараа хөдөлгөж гулсуулна · агаарт чимхэж эргүүлнэ · хоёр гараар томруулна')
                : t('Drag a piece to slide it · drag the space to turn · scroll to zoom', 'Хэсгийг чирж гулсуулна · хоосон зайг чирж эргүүлнэ · гүйлгэж томруулна');

  return (
    <main className="holo" data-mode={mode}>
      <video ref={video} className="holo-video" playsInline muted aria-hidden="true" />
      <div className="holo-grid" aria-hidden="true" />
      <canvas
        ref={gl}
        className="holo-gl"
        aria-label={t('Hologram six-piece burr puzzle', 'Голограм зургаан ширхэгт оньсого')}
        onPointerDown={(e) => {
          try {
            (e.target as HTMLElement).setPointerCapture(e.pointerId);
          } catch {
            /* not every pointer can be captured; it still works without */
          }
          onPointer(e, true);
        }}
        onPointerMove={(e) => onPointer(e)}
        onPointerUp={(e) => onPointer(e, false)}
        onPointerCancel={() => (mouse.current = null)}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse' && !mouse.current?.pinch) mouse.current = null;
        }}
        onWheel={(e) => {
          if (mode === 'mouse') scene.current?.zoomBy(e.deltaY > 0 ? 0.93 : 1.07);
        }}
      />
      <canvas ref={overlay} className="holo-hands" aria-hidden="true" />
      <div className="holo-scan" aria-hidden="true" />

      <header className="holo-top">
        <div className="holo-title">
          <p className="holo-eyebrow">
            <i aria-hidden="true" />
            <span className="holo-word" role="img" aria-label="MindMaze" />
            <span>{t('Hologram Lab', 'Голограм лаборатори')}</span>
          </p>
          <h1>
            {t('Wooden', 'Модон')} <em>{t('burr', 'оньсого')}</em>
          </h1>
        </div>
        <div className="holo-side">
          {hud && (
            <div className="holo-stats" aria-live="polite">
              <div className="holo-pill" data-tone="success">
                <Icon name="out" />
                <small>{t('Out', 'Гарсан')}</small>
                <b>
                  {hud.out}/{hud.total}
                </b>
              </div>
              <div className="holo-pill" data-tone="info">
                <Icon name="move" />
                <small>{t('Moves', 'Нүүдэл')}</small>
                <b>
                  {hud.moves}
                  <span className="holo-best"> / {hud.best}</span>
                </b>
              </div>
              <div className="holo-pill" data-tone="muted">
                <Icon name="clock" />
                <small>{t('Time', 'Хугацаа')}</small>
                <b>{fmt(clock)}</b>
              </div>
              <div className="holo-bar" aria-hidden="true">
                <i style={{ width: `${(hud.out / hud.total) * 100}%` }} />
              </div>
            </div>
          )}
          <Link href="/#play" className="holo-back holo-pill" data-tone="muted">
            <Icon name="back" />
            {t('Home', 'Нүүр')}
          </Link>
        </div>
      </header>

      {mode !== 'intro' && mode !== 'loading' && (
        <footer className="holo-bottom">
          <p className="holo-pill" data-tone={tone} data-spin={toneIcon === 'progress' || undefined}>
            <Icon name={toneIcon} />
            {status}
          </p>
          <div className="holo-actions">
            <label className="holo-level" data-tone="muted">
              <span className="sr-only">{t('Level', 'Түвшин')}</span>
              <select value={level} onChange={(e) => pickLevel(Number(e.target.value))}>
                {(scene.current?.levels ?? []).map((lv, i) => (
                  <option key={i} value={i}>
                    {i + 1}. {t(lv.name[0], lv.name[1])} · {lv.moves} {t('moves', 'нүүдэл')}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="holo-pill" data-tone="review" onClick={() => scene.current?.undo()} disabled={!hud?.canUndo || hud?.solved}>
              <Icon name="undo" />
              {t('Undo', 'Буцаах')}
            </button>
            <button type="button" className="holo-pill" data-tone={hud?.solved ? 'success' : 'pending'} onClick={restart}>
              <Icon name={hud?.solved ? 'check' : 'restart'} />
              {hud?.solved ? t('Play again', 'Дахин тоглох') : t('Restart', 'Эхнээс')}
            </button>
            {mode === 'mouse' && (
              <button type="button" className="holo-pill" data-tone="progress" onClick={startCamera}>
                <Icon name="camera" />
                {t('Use camera', 'Камер ашиглах')}
              </button>
            )}
          </div>
        </footer>
      )}

      {hud?.solved && (
        <div className="holo-solved" aria-hidden="true">
          {t('Solved', 'Тайлагдлаа')}
        </div>
      )}

      {(mode === 'intro' || mode === 'loading') && (
        <div className="holo-intro" role="dialog" aria-modal="true" aria-labelledby="holo-intro-title">
          <div className="holo-card">
            <p className="holo-eyebrow">
              <i aria-hidden="true" />
              <span className="holo-word" role="img" aria-label="MindMaze" />
              <span>{t('Hologram Lab', 'Голограм лаборатори')}</span>
            </p>
            <h1 id="holo-intro-title">
              {t('Solve the burr', 'Оньсогыг')} <em>{t('with your hands.', 'гараараа тайлаарай.')}</em>
            </h1>
            <p>
              {t(
                'Six notched wooden pieces lock each other into one burr. Pinch a piece between your thumb and index finger and move your hand to slide it; it only goes where nothing is in the way. Find the order that frees them, and take all six apart.',
                'Зургаан ховилтой модон хэсэг бие биенээ түгжиж нэг оньсого болжээ. Хэсгийг эрхий, долоовор хуруугаараа чимхээд гараа хөдөлгөж гулсуулаарай; саадгүй зүг рүү л явна. Тэднийг чөлөөлөх дарааллыг олж, зургааг бүгдийг нь салгаарай.',
              )}
            </p>
            <ul className="holo-howto">
              <li>
                <b className="holo-pill" data-tone="success">{t('Pinch & move', 'Чимхээд хөдөлгөх')}</b> {t('slide a piece', 'хэсгийг гулсуулах')}
              </li>
              <li>
                <b className="holo-pill" data-tone="success">{t('Pinch the air', 'Агаарт чимхэх')}</b> {t('turn the puzzle', 'эргүүлэх')}
              </li>
              <li>
                <b className="holo-pill" data-tone="success">{t('Two hands', 'Хоёр гар')}</b> {t('zoom and turn', 'томруулах')}
              </li>
            </ul>
            {error && (
              <p className="holo-error holo-pill" data-tone="fail" role="alert">
                <Icon name="fail" />
                {error === 'denied'
                  ? t('Camera access was blocked. Allow it in your browser, or play with the mouse.', 'Камерын зөвшөөрөл хаагдсан байна. Хөтөч дээрээ зөвшөөрөх эсвэл хулганаар тоглоорой.')
                  : error === 'nocam'
                    ? t('No camera was found. You can play with the mouse instead.', 'Камер олдсонгүй. Хулганаар тоглож болно.')
                    : error === 'webgl'
                      ? t('This browser cannot show 3D graphics.', 'Энэ хөтөч 3D дүрс харуулах боломжгүй.')
                      : t('Hand tracking could not start. Check your connection, or play with the mouse.', 'Гар таних систем асаж чадсангүй. Холболтоо шалгах эсвэл хулганаар тоглоорой.')}
              </p>
            )}
            <div className="holo-actions">
              <button type="button" className="holo-pill" data-tone="progress" data-spin={mode === 'loading' || undefined} onClick={startCamera} disabled={mode === 'loading' || error === 'webgl'}>
                <Icon name={mode === 'loading' ? 'progress' : 'camera'} />
                {mode === 'loading' ? t('Starting camera…', 'Камер асааж байна…') : t('Start camera', 'Камер асаах')}
              </button>
              <button type="button" className="holo-pill" data-tone="navy" onClick={() => setMode('mouse')} disabled={mode === 'loading' || error === 'webgl'}>
                <Icon name="pointer" />
                {t('Play with mouse', 'Хулганаар тоглох')}
              </button>
            </div>
            <p className="holo-note">
              {t('The camera picture stays on your device; nothing is recorded or sent.', 'Камерын дүрс таны төхөөрөмж дээр л үлдэнэ; юу ч бичигдэхгүй, илгээгдэхгүй.')}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
