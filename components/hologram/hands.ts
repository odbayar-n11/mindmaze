/**
 * Hand tracking for the hologram burr (MediaPipe Hand Landmarker, runs in the browser; the
 * camera picture never leaves the device). Turns the 21 landmarks of up to two hands into
 * "pointers" on the screen: where the thumb and index fingertips meet, and whether they pinch.
 */
import type { Landmark, NormalizedLandmark } from '@mediapipe/tasks-vision';

// pinned to the installed package version; the official hand model from Google
const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.2/wasm';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

/** One frame's hands: `screen` are positions in the camera picture (0..1); `world` are the same 21 points in
 *  metres around the hand's centre, true 3D, which is what tells a real pinch from fingers that only overlap
 *  in the picture when the hand is turned. */
export type Detection = { screen: NormalizedLandmark[][]; world: Landmark[][] };

export type Tracker = {
  detect: (video: HTMLVideoElement, now: number) => Detection;
  close: () => void;
};

/**
 * The tracker is loaded once and shared: the hologram page starts loading it as soon as it opens, so
 * by the time the visitor allows the camera the model is usually already there.
 */
let shared: Promise<Tracker> | null = null;
export function loadTracker(): Promise<Tracker> {
  if (!shared) {
    shared = createTracker();
    shared.catch(() => (shared = null)); // a failed load can be tried again
  }
  return shared;
}
/** Frees the shared tracker (when the page closes). */
export function releaseTracker() {
  const p = shared;
  shared = null;
  p?.then((tr) => tr.close()).catch(() => {});
}

async function createTracker(): Promise<Tracker> {
  const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision');
  const files = await FilesetResolver.forVisionTasks(WASM);
  const make = (delegate: 'GPU' | 'CPU') =>
    HandLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: MODEL, delegate },
      runningMode: 'VIDEO',
      numHands: 2,
      // a little stricter than the defaults, so a half-seen hand isn't tracked (and doesn't flicker into a pinch)
      minHandDetectionConfidence: 0.7,
      minHandPresenceConfidence: 0.7,
      minTrackingConfidence: 0.6,
    });
  let lm;
  try {
    lm = await make('GPU');
  } catch {
    lm = await make('CPU');
  }
  let lastTime = -1;
  let last: Detection = { screen: [], world: [] };
  return {
    detect(video, now) {
      if (video.readyState < 2 || video.currentTime === lastTime) return last;
      lastTime = video.currentTime;
      const r = lm.detectForVideo(video, now);
      last = { screen: r.landmarks ?? [], world: r.worldLandmarks ?? [] };
      return last;
    },
    close: () => lm.close(),
  };
}

/** The bones between landmarks, for drawing the hand outline */
export const BONES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

export type Hand = {
  id: string;
  /** landmarks in screen pixels (mirrored, like the picture) */
  pts: { x: number; y: number }[];
  /** the pinch point: between the thumb and index fingertips */
  x: number;
  y: number;
  pinch: boolean;
  /** 0 = fingers apart, 1 = touching */
  closeness: number;
  seen: number;
  /** thumb-to-index gap as a share of the palm's length, smoothed over a few frames */
  gap: number;
  /** frames in a row that looked like a pinch (a grab needs two, so a single bad frame can't grab) */
  closeFrames: number;
};

// Pinch thresholds, in thumb-to-index distance over palm length (wrist to the middle finger's knuckle, about
// 8-9 cm on a child's or an adult's hand alike), measured in 3D. Fingertips touching measure about 0.1-0.15;
// a relaxed open hand 0.6 or more.
const PINCH_ON = 0.24; // closer than this (for two frames) = pinching
const PINCH_OFF = 0.34; // further than this = let go: close to PINCH_ON, so a half-open hand doesn't stay "held"

const dist3 = (a: Landmark, b: Landmark) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

/**
 * Keeps up to two hands across frames: new detections are matched to the nearest hand from the
 * last frame (so a hand keeps its id while it holds a piece), pinch has hysteresis so it doesn't
 * flicker, and the pinch point is smoothed.
 */
export class HandSet {
  hands: Hand[] = [];
  private next = 0;

  update(found: Detection, map: (x: number, y: number) => { x: number; y: number }, now: number) {
    const fresh = found.screen.map((lms, i) => {
      const pts = lms.map((p) => map(p.x, p.y));
      const w = found.world[i];
      let gap: number;
      if (w && w.length >= 21) {
        gap = dist3(w[4], w[8]) / (dist3(w[0], w[9]) || 1);
      } else {
        // no 3D points (shouldn't happen): fall back to the picture, which overstates closeness when turned
        const size = Math.hypot(pts[0].x - pts[9].x, pts[0].y - pts[9].y) || 1;
        gap = Math.hypot(pts[4].x - pts[8].x, pts[4].y - pts[8].y) / size;
      }
      return { pts, gap, x: (pts[4].x + pts[8].x) / 2, y: (pts[4].y + pts[8].y) / 2 };
    });
    const used = new Set<Hand>();
    for (const f of fresh) {
      let best: Hand | null = null;
      let bestD = Infinity;
      for (const h of this.hands) {
        if (used.has(h)) continue;
        const d = Math.hypot(h.x - f.x, h.y - f.y);
        if (d < bestD) {
          bestD = d;
          best = h;
        }
      }
      if (!best || bestD > 260) {
        best = { id: `hand${this.next++}`, pts: f.pts, x: f.x, y: f.y, pinch: false, closeness: 0, seen: now, gap: f.gap, closeFrames: 0 };
        this.hands.push(best);
      }
      used.add(best);
      const k = best.pinch ? 0.55 : 0.7; // steadier while holding
      best.x += (f.x - best.x) * k;
      best.y += (f.y - best.y) * k;
      best.pts = f.pts;
      // light smoothing: one jittery frame can't flip the pinch, but opening the fingers still lets go at once
      best.gap = f.gap > best.gap ? f.gap * 0.8 + best.gap * 0.2 : f.gap * 0.6 + best.gap * 0.4;
      best.closeness = Math.max(0, Math.min(1, (0.55 - best.gap) / (0.55 - PINCH_ON)));
      if (best.pinch) {
        if (best.gap > PINCH_OFF) {
          best.pinch = false;
          best.closeFrames = 0;
        }
      } else {
        best.closeFrames = best.gap < PINCH_ON ? best.closeFrames + 1 : 0;
        if (best.closeFrames >= 2) best.pinch = true;
      }
      best.seen = now;
    }
    // a hand that has been out of sight for a moment is let go
    this.hands = this.hands.filter((h) => now - h.seen < 220);
  }
}
