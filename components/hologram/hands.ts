/**
 * Hand tracking for the hologram burr (MediaPipe Hand Landmarker, runs in the browser; the
 * camera picture never leaves the device). Turns the 21 landmarks of up to two hands into
 * "pointers" on the screen: where the thumb and index fingertips meet, and whether they pinch.
 */
import type { NormalizedLandmark } from '@mediapipe/tasks-vision';

// pinned to the installed package version; the official hand model from Google
const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.2/wasm';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

export type Tracker = {
  detect: (video: HTMLVideoElement, now: number) => NormalizedLandmark[][];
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
      minHandDetectionConfidence: 0.6,
      minHandPresenceConfidence: 0.6,
      minTrackingConfidence: 0.5,
    });
  let lm;
  try {
    lm = await make('GPU');
  } catch {
    lm = await make('CPU');
  }
  let lastTime = -1;
  let last: NormalizedLandmark[][] = [];
  return {
    detect(video, now) {
      if (video.readyState < 2 || video.currentTime === lastTime) return last;
      lastTime = video.currentTime;
      last = lm.detectForVideo(video, now).landmarks ?? [];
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
};

/**
 * Keeps up to two hands across frames: new detections are matched to the nearest hand from the
 * last frame (so a hand keeps its id while it holds a piece), pinch has hysteresis so it doesn't
 * flicker, and the pinch point is smoothed.
 */
export class HandSet {
  hands: Hand[] = [];
  private next = 0;

  update(found: NormalizedLandmark[][], map: (x: number, y: number) => { x: number; y: number }, now: number) {
    const fresh = found.map((lms) => {
      const pts = lms.map((p) => map(p.x, p.y));
      const size = Math.hypot(pts[0].x - pts[9].x, pts[0].y - pts[9].y) || 1;
      const gap = Math.hypot(pts[4].x - pts[8].x, pts[4].y - pts[8].y) / size;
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
        best = { id: `hand${this.next++}`, pts: f.pts, x: f.x, y: f.y, pinch: false, closeness: 0, seen: now };
        this.hands.push(best);
      }
      used.add(best);
      const k = best.pinch ? 0.55 : 0.7; // steadier while holding
      best.x += (f.x - best.x) * k;
      best.y += (f.y - best.y) * k;
      best.pts = f.pts;
      best.closeness = Math.max(0, Math.min(1, (0.6 - f.gap) / 0.45));
      if (best.pinch ? f.gap > 0.48 : f.gap < 0.3) best.pinch = !best.pinch;
      best.seen = now;
    }
    // a hand that has been out of sight for a moment is let go
    this.hands = this.hands.filter((h) => now - h.seen < 220);
  }
}
