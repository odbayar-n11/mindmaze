/**
 * The wooden six-piece burr for /puzzles/hologram (three.js r128): a take-apart puzzle.
 *
 * The burr starts fully assembled. Its six notched bars (cubes from burrLevels.ts) lock each other in:
 * a bar can only slide where no other bar is in the way, one cube at a time, in any of the six
 * directions. Grab a bar (pinch, or press with the mouse) and move your hand: the bar follows along
 * the direction that best matches the movement, stopping where it is blocked. A bar with a clear path
 * out can be pulled right out of the puzzle. Take all six out to solve it.
 * Pinching empty space with one hand turns the puzzle; with both hands, it zooms and turns.
 *
 * Pointers (hands or the mouse) are fed in screen pixels through `setPointers` every frame.
 */
import * as THREE from 'three';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LEVELS } from './burrLevels';

export type Pointer = { id: string; x: number; y: number; pinch: boolean };
export type HudState = {
  out: number;
  total: number;
  moves: number;
  best: number;
  solved: boolean;
  /** zoom, 1 = normal */
  scale: number;
  /** two hands are zooming / turning */
  zooming: boolean;
  /** a bar is being moved */
  carrying: boolean;
  /** the moved bar is blocked both ways (it can't move in this direction) */
  stuck: boolean;
  /** the moved bar has a clear path out */
  canPull: boolean;
  /** a hand or the mouse is over a bar */
  hovering: boolean;
  canUndo: boolean;
};

const WOOD = '/img/wood.jpg';
const WOOD_BUMP = '/img/wood-bump.jpg';
const DIST = 34;
const PULL = 3.2; // cubes a bar with a clear path must be pulled to come out
const AX = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
const damp = (k: number, dt: number) => 1 - Math.exp(-k * dt);
const vkey = (x: number, y: number, z: number) => `${x},${y},${z}`;

type Piece = {
  cubes: [number, number, number][];
  root: THREE.Group;
  body: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
  /** settled position, in whole cubes */
  at: THREE.Vector3;
  /** drawn position (eases towards `at`, or follows the hand) */
  shown: THREE.Vector3;
  out: boolean;
  /** when it came out: it flies off along `outDir` and fades */
  outT: number;
  outDir: THREE.Vector3;
  heldBy: string | null;
  hover: number;
};
type Grip = {
  mode: 'piece' | 'turn';
  piece: number;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  /** the direction the bar moves in, picked once the hand has moved a little; -1 = not yet */
  axis: number;
  /** how far it may go along that axis: [min, max] in cubes, Infinity = clear path out */
  range: [number, number];
  t: number;
};
type Step = { piece: number; from: THREE.Vector3; wasOut: boolean };

export class HoloBurrScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(34, 1, 0.1, 300);
  private puzzle = new THREE.Group();
  private pieces: Piece[] = [];
  private grips = new Map<string, Grip>();
  private pinchWas = new Map<string, boolean>();
  private pointers: Pointer[] = [];
  private ray = new THREE.Raycaster();
  private rotX = 0.5;
  private rotY = -0.65;
  private tRotX = 0.5;
  private tRotY = -0.65;
  private scale = 1;
  private tScale = 1;
  private two: { dist: number; scale: number; mx: number; my: number } | null = null;
  private time = 0;
  private solvedAt = -1;
  private platform: THREE.Group;
  private dust: THREE.Points;
  private themed: (THREE.LineBasicMaterial | THREE.PointsMaterial)[] = [];
  private dark: boolean | null = null;
  private history: Step[] = [];
  private moves = 0;
  private level = 0;
  private textures: { map: THREE.Texture; bump: THREE.Texture }[] = [];
  private w = 1;
  private h = 1;
  hud: HudState = {
    out: 0, total: 6, moves: 0, best: 0, solved: false, scale: 1, zooming: false,
    carrying: false, stuck: false, canPull: false, hovering: false, canUndo: false,
  };

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.camera.position.set(0, 0, DIST);
    this.scene.add(this.puzzle);

    // warm light on the wood, as on the puzzle page
    this.scene.add(new THREE.HemisphereLight(0xfff3e0, 0x6b4a2a, 0.8));
    const key = new THREE.DirectionalLight(0xfff1dc, 1.6);
    key.position.set(-8, 14, 12);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0xdfeeff, 0.55);
    rim.position.set(10, -4, -8);
    this.scene.add(rim);
    const loader = new THREE.TextureLoader();
    const aniso = this.renderer.capabilities.getMaxAnisotropy();
    for (let i = 0; i < 6; i++) {
      const map = loader.load(WOOD);
      const bump = loader.load(WOOD_BUMP);
      [map, bump].forEach((t) => {
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = aniso;
        t.offset.set(((i + 3) * 0.173) % 1, ((i + 3) * 0.311) % 1); // each bar shows its own strip of grain
      });
      map.encoding = THREE.sRGBEncoding;
      this.textures.push({ map, bump });
    }

    // the projector the puzzle floats over: thin rings in the page's blue
    this.platform = new THREE.Group();
    const ringMat = (o: number) => {
      const m = new THREE.LineBasicMaterial({ color: 0x0b56a6, transparent: true, opacity: o, depthWrite: false });
      this.themed.push(m);
      return m;
    };
    for (const [r, o] of [
      [6.5, 0.55],
      [7.4, 0.25],
      [4.2, 0.18],
    ] as const) {
      const pts = Array.from({ length: 97 }, (_, k) => {
        const a = (k / 96) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
      });
      this.platform.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), ringMat(o)));
    }
    const ticks: THREE.Vector3[] = [];
    for (let k = 0; k < 48; k++) {
      const a = (k / 48) * Math.PI * 2;
      const r2 = k % 4 ? 7 : 7.3;
      ticks.push(new THREE.Vector3(Math.cos(a) * 6.7, 0, Math.sin(a) * 6.7), new THREE.Vector3(Math.cos(a) * r2, 0, Math.sin(a) * r2));
    }
    this.platform.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ticks), ringMat(0.45)));
    this.scene.add(this.platform);

    const n = 160;
    const pos = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) {
      const r = 4 + Math.random() * 9;
      const a = Math.random() * Math.PI * 2;
      pos[k * 3] = Math.cos(a) * r;
      pos[k * 3 + 1] = -6 + Math.random() * 14;
      pos[k * 3 + 2] = Math.sin(a) * r;
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dustMat = new THREE.PointsMaterial({ color: 0x0b56a6, size: 0.08, transparent: true, opacity: 0.35, depthWrite: false });
    this.themed.push(dustMat);
    this.dust = new THREE.Points(dg, dustMat);
    this.scene.add(this.dust);

    this.setLevel(0);
  }

  /** builds one bar from its cubes, the wood grain running along its length */
  private buildPiece(i: number, cubes: [number, number, number][]): Piece {
    const axis = [0, 0, 1, 1, 2, 2][i];
    const geos = cubes.map(([x, y, z]) => {
      const g = new THREE.BoxGeometry(1, 1, 1);
      // spread the texture along the bar so the grain runs on from cube to cube
      const along = [x, y, z][axis] + 4;
      const uv = g.attributes.uv as THREE.BufferAttribute;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, (uv.getX(k) + along) / 8, uv.getY(k) * 0.25 + ((x + y + z) & 3) * 0.25);
      g.translate(x + 0.5, y + 0.5, z + 0.5);
      return g;
    });
    const geo = BufferGeometryUtils.mergeBufferGeometries(geos);
    geos.forEach((g) => g.dispose());
    const tex = this.textures[i];
    const mat = new THREE.MeshStandardMaterial({
      map: tex.map,
      bumpMap: tex.bump,
      bumpScale: 0.012,
      color: new THREE.Color().setHSL(0.07 + (i % 3) * 0.012, 0.42 + (i % 2) * 0.1, 0.74 + (i % 3) * 0.04),
      roughness: 0.62,
      metalness: 0,
      emissive: new THREE.Color(0x2f7fd6),
      emissiveIntensity: 0,
      transparent: true,
    });
    const body = new THREE.Mesh(geo, mat);
    body.userData.piece = i;
    // faint lines along every cube edge, as on a hand-cut burr
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo),
      new THREE.LineBasicMaterial({ color: 0x3b2614, transparent: true, opacity: 0.18 }),
    );
    const root = new THREE.Group();
    root.add(body, edges);
    this.puzzle.add(root);
    return {
      cubes,
      root,
      body,
      mat,
      at: new THREE.Vector3(),
      shown: new THREE.Vector3(),
      out: false,
      outT: 0,
      outDir: new THREE.Vector3(),
      heldBy: null,
      hover: 0,
    };
  }

  get levels() {
    return LEVELS;
  }

  /** starts a level: the burr fully assembled */
  setLevel(index: number) {
    this.level = index;
    for (const p of this.pieces) {
      this.puzzle.remove(p.root);
      p.root.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        (m.material as THREE.Material | undefined)?.dispose();
      });
    }
    this.pieces = LEVELS[index].pieces.map((c, i) => this.buildPiece(i, c));
    this.restart();
  }

  restart() {
    for (const p of this.pieces) {
      p.at.set(0, 0, 0);
      p.shown.set(0, 0, 0);
      p.out = false;
      p.heldBy = null;
      p.root.visible = true;
    }
    this.grips.clear();
    this.history = [];
    this.moves = 0;
    this.solvedAt = -1;
  }

  undo() {
    const s = this.history.pop();
    if (!s) return;
    const p = this.pieces[s.piece];
    p.at.copy(s.from);
    p.out = s.wasOut;
    p.root.visible = true;
    if (!p.out) p.shown.copy(p.at).add(p.outDir.clone().multiplyScalar(p.outT > 0 ? 6 : 0));
    p.outT = 0;
    this.moves = Math.max(0, this.moves - 1);
    this.solvedAt = -1;
  }

  setTheme(dark: boolean) {
    if (dark === this.dark) return;
    this.dark = dark;
    for (const m of this.themed) m.color.set(dark ? 0x5aa2f0 : 0x0b56a6);
  }

  resize(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.position.z = DIST * Math.max(1, 1.2 / this.camera.aspect);
    this.camera.updateProjectionMatrix();
  }

  setPointers(p: Pointer[]) {
    this.pointers = p;
  }

  zoomBy(f: number) {
    this.tScale = THREE.MathUtils.clamp(this.tScale * f, 0.5, 2);
  }

  /** do the cubes of piece i, moved to `at`, run into any other piece still in the puzzle? */
  private blocked(i: number, at: THREE.Vector3) {
    const occ = new Set<string>();
    this.pieces.forEach((q, j) => {
      if (j === i || q.out) return;
      for (const [x, y, z] of q.cubes) occ.add(vkey(x + q.at.x, y + q.at.y, z + q.at.z));
    });
    return this.pieces[i].cubes.some(([x, y, z]) => occ.has(vkey(x + at.x, y + at.y, z + at.z)));
  }

  /** how far piece i can slide along an axis from where it is: [min, max], Infinity = clear path out */
  private range(i: number, axis: number): [number, number] {
    const p = this.pieces[i];
    const out: [number, number] = [0, 0];
    for (const dir of [1, -1]) {
      let k = 0;
      while (k < 12 && !this.blocked(i, p.at.clone().addScaledVector(AX[axis], dir * (k + 1)))) k++;
      const v = k >= 12 ? Infinity : k;
      if (dir > 0) out[1] = v;
      else out[0] = -v;
    }
    return out;
  }

  private ndc(x: number, y: number) {
    return new THREE.Vector2((x / this.w) * 2 - 1, -(y / this.h) * 2 + 1);
  }

  /** screen pixels per cube along an axis, at a piece */
  private screenAxis(i: number, axis: number) {
    const c = this.pieces[i].root.localToWorld(new THREE.Vector3(0.5, 0.5, 0.5));
    const a = c.clone().project(this.camera);
    const b = this.puzzle.localToWorld(this.puzzle.worldToLocal(c.clone()).add(AX[axis])).project(this.camera);
    return new THREE.Vector2(((b.x - a.x) / 2) * this.w, (-(b.y - a.y) / 2) * this.h);
  }

  private pick(x: number, y: number): number {
    this.ray.setFromCamera(this.ndc(x, y), this.camera);
    const live = this.pieces.filter((p) => !p.out && !p.heldBy).map((p) => p.body);
    const hit = this.ray.intersectObjects(live, false)[0];
    return hit ? (hit.object.userData.piece as number) : -1;
  }

  private handlePointers() {
    const live = new Set(this.pointers.map((p) => p.id));
    for (const id of [...this.grips.keys()]) if (!live.has(id)) this.release(id);
    for (const id of [...this.pinchWas.keys()]) if (!live.has(id)) this.pinchWas.delete(id);

    for (const p of this.pointers) {
      const was = this.pinchWas.get(p.id) ?? false;
      if (p.pinch && !was) this.grab(p);
      if (!p.pinch && was) this.release(p.id);
      this.pinchWas.set(p.id, p.pinch);
    }

    for (const p of this.pointers) {
      const g = this.grips.get(p.id);
      if (!g || g.mode !== 'piece') continue;
      const dx = p.x - g.startX;
      const dy = p.y - g.startY;
      // the direction is chosen once the hand has moved a little: the axis that best matches it
      if (g.axis < 0 && Math.hypot(dx, dy) > 14) {
        let best = -1;
        let score = 0;
        for (let a = 0; a < 3; a++) {
          const s = this.screenAxis(g.piece, a);
          const len = s.length();
          if (len < 6) continue; // pointing straight at the camera: can't be dragged
          const sc = (Math.abs(dx * s.x + dy * s.y) / (len * Math.hypot(dx, dy))) * Math.min(1, len / 30);
          if (sc > score) {
            score = sc;
            best = a;
          }
        }
        if (best >= 0) {
          g.axis = best;
          g.range = this.range(g.piece, best);
          g.startX = p.x - dx * 0.4; // keep a little of the movement that picked the axis
          g.startY = p.y - dy * 0.4;
        }
      }
      if (g.axis >= 0) {
        const s = this.screenAxis(g.piece, g.axis);
        const t = ((p.x - g.startX) * s.x + (p.y - g.startY) * s.y) / s.lengthSq();
        g.t = THREE.MathUtils.clamp(t, g.range[0] === -Infinity ? -PULL - 1 : g.range[0], g.range[1] === Infinity ? PULL + 1 : g.range[1]);
        const piece = this.pieces[g.piece];
        // pulled out far enough along a clear path: the bar comes out of the puzzle
        if ((g.range[1] === Infinity && g.t >= PULL) || (g.range[0] === -Infinity && g.t <= -PULL)) {
          this.history.push({ piece: g.piece, from: piece.at.clone(), wasOut: false });
          piece.out = true;
          piece.outT = 0;
          piece.outDir.copy(AX[g.axis]).multiplyScalar(Math.sign(g.t));
          piece.shown.copy(piece.at).addScaledVector(AX[g.axis], g.t);
          piece.heldBy = null;
          this.grips.delete(p.id);
          this.moves++;
          if (this.pieces.every((q) => q.out)) this.solvedAt = this.time;
        }
      }
    }

    const turners = this.pointers.filter((p) => this.grips.get(p.id)?.mode === 'turn');
    if (turners.length >= 2) {
      const [a, b] = turners;
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      if (!this.two) this.two = { dist, scale: this.tScale, mx, my };
      this.tScale = THREE.MathUtils.clamp((this.two.scale * dist) / Math.max(40, this.two.dist), 0.5, 2);
      this.tRotY += (mx - this.two.mx) * 0.006;
      this.tRotX = THREE.MathUtils.clamp(this.tRotX + (my - this.two.my) * 0.006, -1.4, 1.4);
      this.two.mx = mx;
      this.two.my = my;
    } else {
      this.two = null;
      for (const p of turners) {
        const g = this.grips.get(p.id)!;
        this.tRotY += (p.x - g.lastX) * 0.008;
        this.tRotX = THREE.MathUtils.clamp(this.tRotX + (p.y - g.lastY) * 0.008, -1.4, 1.4);
      }
    }
    for (const p of this.pointers) {
      const g = this.grips.get(p.id);
      if (g) {
        g.lastX = p.x;
        g.lastY = p.y;
      }
    }
  }

  private grab(p: Pointer) {
    const i = this.solvedAt >= 0 ? -1 : this.pick(p.x, p.y);
    const base = { startX: p.x, startY: p.y, lastX: p.x, lastY: p.y, axis: -1, range: [0, 0] as [number, number], t: 0 };
    if (i < 0) {
      this.grips.set(p.id, { mode: 'turn', piece: -1, ...base });
      return;
    }
    this.pieces[i].heldBy = p.id;
    this.grips.set(p.id, { mode: 'piece', piece: i, ...base });
  }

  private release(id: string) {
    const g = this.grips.get(id);
    this.grips.delete(id);
    if (!g || g.mode !== 'piece') return;
    const piece = this.pieces[g.piece];
    piece.heldBy = null;
    if (g.axis < 0) return;
    // settle on the nearest whole cube it can be at
    const lo = g.range[0] === -Infinity ? -PULL + 1 : g.range[0];
    const hi = g.range[1] === Infinity ? PULL - 1 : g.range[1];
    const k = THREE.MathUtils.clamp(Math.round(g.t), lo, hi);
    if (k !== 0) {
      this.history.push({ piece: g.piece, from: piece.at.clone(), wasOut: false });
      piece.at.addScaledVector(AX[g.axis], k);
      this.moves++;
    }
  }

  update(dt: number) {
    this.time += dt;
    this.handlePointers();

    if (this.solvedAt >= 0 && this.grips.size === 0) this.tRotY += dt * 0.25;
    this.rotX += (this.tRotX - this.rotX) * damp(8, dt);
    this.rotY += (this.tRotY - this.rotY) * damp(8, dt);
    this.scale += (this.tScale - this.scale) * damp(8, dt);
    this.puzzle.rotation.set(this.rotX, this.rotY, 0);
    this.puzzle.scale.setScalar(this.scale);
    this.puzzle.updateMatrixWorld(true);
    this.platform.scale.setScalar(this.scale);
    this.platform.rotation.y = this.time * 0.12;
    this.platform.position.y = -7 * this.scale;
    this.dust.rotation.y = this.time * 0.04;

    // which bar is under a hand or the mouse (not pinching): it lights up a little
    const hoverIds = new Set<number>();
    for (const p of this.pointers) if (!p.pinch && !this.grips.has(p.id)) hoverIds.add(this.pick(p.x, p.y));

    let carrying = false;
    let stuck = false;
    let canPull = false;
    this.pieces.forEach((p, i) => {
      const g = p.heldBy ? this.grips.get(p.heldBy) : undefined;
      if (p.out) {
        // flies off along the direction it came out and fades away
        p.outT += dt;
        p.shown.addScaledVector(p.outDir, dt * (6 + p.outT * 30));
        p.mat.opacity = Math.max(0, 1 - p.outT * 1.6);
        p.root.visible = p.mat.opacity > 0.01;
      } else {
        p.mat.opacity = 1;
        const want = p.at.clone();
        if (g && g.axis >= 0) {
          want.addScaledVector(AX[g.axis], g.t);
          carrying = true;
          if (g.range[0] === 0 && g.range[1] === 0) stuck = true;
          if (g.range[0] === -Infinity || g.range[1] === Infinity) canPull = true;
          p.shown.lerp(want, damp(24, dt));
        } else {
          if (g) carrying = true;
          p.shown.lerp(want, damp(14, dt));
        }
      }
      p.root.position.copy(p.shown);
      const hot = p.heldBy ? 1 : hoverIds.has(i) ? 0.6 : 0;
      p.hover += (hot - p.hover) * damp(12, dt);
      p.mat.emissiveIntensity = p.hover * 0.14;
    });

    this.hud = {
      out: this.pieces.filter((p) => p.out).length,
      total: 6,
      moves: this.moves,
      best: LEVELS[this.level].moves,
      solved: this.solvedAt >= 0,
      scale: this.scale,
      zooming: this.two !== null,
      carrying,
      stuck,
      canPull,
      hovering: hoverIds.size > 0 && !hoverIds.has(-1),
      canUndo: this.history.length > 0,
    };
    this.renderer.render(this.scene, this.camera);
  }

  /** development only: where each piece is on screen, and its axes as screen vectors */
  debugPieces() {
    return this.pieces.map((p, i) => {
      const c = p.root.localToWorld(new THREE.Vector3(0.5, 0.5, 0.5)).project(this.camera);
      // a point on the bar that is actually visible: the centre of its first cube that a ray hits
      return {
        out: p.out,
        at: { x: ((c.x + 1) / 2) * this.w, y: ((1 - c.y) / 2) * this.h },
        axes: [0, 1, 2].map((a) => this.screenAxis(i, a)),
        cubes: p.cubes.map(([x, y, z]) => {
          const v = p.root.localToWorld(new THREE.Vector3(x + 0.5, y + 0.5, z + 0.5)).project(this.camera);
          return { x: ((v.x + 1) / 2) * this.w, y: ((1 - v.y) / 2) * this.h };
        }),
      };
    });
  }

  dispose() {
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      for (const x of Array.isArray(mat) ? mat : mat ? [mat] : []) x.dispose();
    });
    for (const t of this.textures) {
      t.map.dispose();
      t.bump.dispose();
    }
    this.renderer.dispose();
  }
}
