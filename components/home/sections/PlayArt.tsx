/** Blue drawings for the Part 03 poster cards (sections/Approach.tsx), each in a different hand, like a poster series:
 *  burr = a pixel-art burr puzzle, riddle = a hatched question mark with an eye for its dot, code = a dotted padlock. */
// The burr as isometric pixel art: the classic six-piece silhouette (three crossing pairs of bars) drawn voxel by
// voxel, back to front, into a pixel grid. One colour, so the faces read by texture: tops solid, right faces in
// stripes, left faces in a checker dither; faces hidden by a neighbouring voxel stay paper. Rows of equal pixels
// are merged into single rects.
const BURR = (() => {
  const N = 10; // bar length in voxels; the 4x4 core sits in the middle
  const lo = N / 2 - 2, hi = N / 2 + 1;
  const vox: [number, number, number][] = [];
  for (let x = 0; x < N; x++)
    for (let y = 0; y < N; y++)
      for (let z = 0; z < N; z++) {
        const xPair = y >= lo + 1 && y <= hi - 1 && z >= lo && z <= hi;
        const yPair = x >= lo && x <= hi && z >= lo + 1 && z <= hi - 1;
        const zPair = x >= lo + 1 && x <= hi - 1 && y >= lo && y <= hi;
        if (xPair || yPair || zPair) vox.push([x, y, z]);
      }
  const has = new Set(vox.map((v) => v.join()));
  const at = (x: number, y: number, z: number) => has.has([x, y, z].join());
  vox.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
  const S = 4; // half the width of one voxel in pixels (even, and small so each pixel shows)
  const W = 2 * N * S + 2, H = 2 * N * S + 2;
  const grid = new Uint8Array(W * H);
  const inPoly = (px: number, py: number, pts: number[][]) => {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
  const top = [[0, S / 2], [S, 0], [2 * S, S / 2], [S, S]];
  const left = [[0, S / 2], [S, S], [S, 2 * S], [0, 1.5 * S]];
  const right = [[S, S], [2 * S, S / 2], [2 * S, 1.5 * S], [S, 2 * S]];
  for (const [x, y, z] of vox) {
    const ox = (x - y) * S + (N - 1) * S + 1;
    const oy = ((x + y) * S) / 2 - z * S + (N - 1) * S + 1;
    const showT = !at(x, y, z + 1), showR = !at(x + 1, y, z), showL = !at(x, y + 1, z);
    for (let v = 0; v < 2 * S; v++)
      for (let u = 0; u < 2 * S; u++) {
        const cu = u + 0.5, cv = v + 0.5;
        const face = inPoly(cu, cv, top) ? (showT ? 1 : 4) : inPoly(cu, cv, right) ? (showR ? 3 : 4) : inPoly(cu, cv, left) ? (showL ? 2 : 4) : 0;
        if (face) grid[(oy + v) * W + ox + u] = face;
      }
  }
  const ink = (x: number, y: number) => {
    const f = grid[y * W + x];
    return f === 1 || (f === 3 && y % 2 === 0) || (f === 2 && (x + y) % 2 === 0);
  };
  const runs: [number, number, number][] = [];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; ) {
      if (!ink(x, y)) { x++; continue; }
      let e = x + 1;
      while (e < W && ink(e, y)) e++;
      runs.push([x, y, e - x]);
      x = e;
    }
  // crop the view to the drawing itself, so its size on the card is the size of the burr, not of an empty margin
  const x0 = Math.min(...runs.map((r) => r[0])), x1 = Math.max(...runs.map((r) => r[0] + r[2]));
  const y0 = Math.min(...runs.map((r) => r[1])), y1 = Math.max(...runs.map((r) => r[1])) + 1;
  return { view: `${x0} ${y0} ${x1 - x0} ${y1 - y0}`, runs };
})();

export function PlayArt({ kind }: { kind: string }) {
  if (kind === 'burr')
    return (
      <svg viewBox={BURR.view} className="pl-art pl-burr" aria-hidden="true" shapeRendering="crispEdges">
        {BURR.runs.map(([x, y, w]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={w} height="1.02" />
        ))}
      </svg>
    );
  if (kind === 'riddle')
    return (
      <svg viewBox="0 0 200 260" className="pl-art" aria-hidden="true">
        <defs>
          <pattern id="pl-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
            <rect width="7" height="2.4" />
          </pattern>
          <clipPath id="pl-q">
            <path d="M58 82c0-30 20-54 46-54s46 21 46 48c0 22-12 34-30 46-14 9-18 17-18 34v16H78v-20c0-24 8-38 28-52 14-10 18-16 18-26 0-12-8-20-20-20s-20 9-20 28H58z" />
          </clipPath>
        </defs>
        <rect x="0" y="0" width="200" height="200" fill="url(#pl-hatch)" clipPath="url(#pl-q)" />
        <path
          d="M58 82c0-30 20-54 46-54s46 21 46 48c0 22-12 34-30 46-14 9-18 17-18 34v16H78v-20c0-24 8-38 28-52 14-10 18-16 18-26 0-12-8-20-20-20s-20 9-20 28H58z"
          fill="none"
          strokeWidth="6"
          strokeLinejoin="round"
          className="pl-stroke"
        />
        <ellipse cx="91" cy="222" rx="28" ry="20" />
        <ellipse cx="91" cy="222" rx="15" ry="13" className="pl-paper" />
        <circle cx="94" cy="222" r="7" />
        <path d="M58 212l-16-10M124 212l16-10M91 198v-16" strokeWidth="5" strokeLinecap="round" className="pl-stroke" />
      </svg>
    );
  return (
    <svg viewBox="0 0 200 240" className="pl-art" aria-hidden="true">
      <path d="M58 104V72a42 42 0 0 1 84 0v32" fill="none" strokeWidth="18" className="pl-stroke" />
      <rect x="28" y="96" width="144" height="128" rx="14" />
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3].map((c) =>
          (r === 1 || r === 2) && (c === 1 || c === 2) ? null : (
            <circle key={`${r}${c}`} cx={52 + c * 32} cy={118 + r * 28} r={r % 2 === c % 2 ? 9 : 6} className="pl-paper" />
          ),
        ),
      )}
      <circle cx="100" cy="150" r="17" className="pl-paper" />
      <circle cx="100" cy="150" r="9" />
      <path d="M100 162l-8 26h16z" className="pl-paper" />
    </svg>
  );
}
