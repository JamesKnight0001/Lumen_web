import { useLayoutEffect, useRef } from "react";

// Twelve beats per stride. [elbow/knee X,Y, wrist/hock X,Y, paw pivot X,Y, toe angle deg].
// During stance the paw pivot travels 50 units per beat, locked to the scrolling snow.
const front = [
  [732, 278, 822, 286, 858, 304, 22],
  [706, 312, 788, 350, 822, 382, 30],
  [664, 338, 748, 392, 774, 418, 0],
  [635, 348, 710, 395, 724, 418, 0],
  [620, 339, 666, 398, 674, 418, 0],
  [610, 322, 616, 393, 624, 418, 0],
  [596, 294, 566, 364, 550, 388, 64],
  [614, 286, 598, 358, 570, 372, 114],
  [646, 298, 688, 348, 658, 366, 122],
  [688, 292, 752, 322, 746, 352, 86],
  [714, 270, 794, 282, 814, 314, 46],
  [734, 264, 824, 268, 858, 278, 14],
];

const hind = [
  [370, 268, 302, 298, 240, 330, 154],
  [394, 278, 330, 292, 264, 308, 168],
  [442, 294, 368, 300, 304, 320, 158],
  [506, 304, 424, 324, 360, 350, 118],
  [544, 294, 468, 338, 424, 374, 86],
  [558, 276, 500, 332, 496, 386, 52],
  [554, 278, 512, 342, 548, 386, 20],
  [534, 308, 488, 372, 545, 418, 0],
  [505, 342, 448, 382, 495, 418, 0],
  [478, 358, 408, 376, 445, 418, 0],
  [436, 336, 364, 362, 395, 418, 0],
  [412, 308, 328, 338, 302, 382, 98],
];

// [head drop, pitch deg, reach X] — skull lags shoulder impact, then drives forward.
const neck = [
  [-13, -5, 22], [-6, -3, 21], [8, 0, 14], [24, 6, 4], [32, 9, -6], [19, 7, -15],
  [0, 1, -19], [-13, -3, -15], [-7, 0, -8], [3, 3, 3], [-5, -1, 11], [-15, -5, 18],
];

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

// Smooth periodic Catmull-Rom interpolation without velocity kinks.
function pose(rows: number[][], rawBeat: number): number[] {
  const n = rows.length;
  const beat = ((rawBeat % n) + n) % n;
  const i = Math.floor(beat);
  const u = beat - i;
  const u2 = u * u;
  const u3 = u2 * u;
  const p0 = rows[(i - 1 + n) % n];
  const p1 = rows[i];
  const p2 = rows[(i + 1) % n];
  const p3 = rows[(i + 2) % n];
  const out = new Array<number>(p1.length);
  for (let j = 0; j < p1.length; j++) {
    const v0 = p0[j], v1 = p1[j], v2 = p2[j], v3 = p3[j];
    const m1 = 0.5 * (v2 - v0);
    const m2 = 0.5 * (v3 - v1);
    const val = (2 * u3 - 3 * u2 + 1) * v1
      + (u3 - 2 * u2 + u) * m1
      + (-2 * u3 + 3 * u2) * v2
      + (u3 - u2) * m2;
    out[j] = val;
  }
  return out;
}

// Smooth tapered muscular segment with slight outer bulge for cel-shaded anatomy.
function segment(
  x: number,
  y: number,
  a: number,
  b: number,
  r: number,
  w: number,
  bulge = 1.0,
): string {
  const dx = a - x;
  const dy = b - y;
  const len = Math.max(0.001, Math.hypot(dx, dy));
  const nx = dy / len;
  const ny = -dx / len;
  const mx = x * 0.62 + a * 0.38;
  const my = y * 0.62 + b * 0.38;
  const br = (r * 0.72 + w * 0.28) * bulge;
  const bw = (r * 0.42 + w * 0.58) * (0.94 + 0.06 * bulge);
  return `M${(x + nx * r).toFixed(1)} ${(y + ny * r).toFixed(1)}`
    + `Q${(mx + nx * br).toFixed(1)} ${(my + ny * br).toFixed(1)} ${(a + nx * w).toFixed(1)} ${(b + ny * w).toFixed(1)}`
    + `A${w.toFixed(1)} ${w.toFixed(1)} 0 0 1 ${(a - nx * w).toFixed(1)} ${(b - ny * w).toFixed(1)}`
    + `Q${(mx - nx * bw).toFixed(1)} ${(my - ny * bw).toFixed(1)} ${(x - nx * r).toFixed(1)} ${(y - ny * r).toFixed(1)}`
    + `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(x + nx * r).toFixed(1)} ${(y + ny * r).toFixed(1)}Z`;
}

// Subtle angular cel-shaded trailing-edge shadow (never balloons or forms ovals at joints).
function segmentShade(x: number, y: number, a: number, b: number, r: number, w: number): string {
  const dx = a - x;
  const dy = b - y;
  const len = Math.max(0.001, Math.hypot(dx, dy));
  const nx = dy / len;
  const ny = -dx / len;
  const mx = x * 0.62 + a * 0.38;
  const my = y * 0.62 + b * 0.38;
  return `M${(x - nx * r * 0.42).toFixed(1)} ${(y - ny * r * 0.42).toFixed(1)}`
    + `L${(a - nx * w * 0.38).toFixed(1)} ${(b - ny * w * 0.38).toFixed(1)}`
    + `L${(a - nx * w * 0.96).toFixed(1)} ${(b - ny * w * 0.96).toFixed(1)}`
    + `Q${(mx - nx * (r * 0.66 + w * 0.3)).toFixed(1)} ${(my - ny * (r * 0.66 + w * 0.3)).toFixed(1)} ${(x - nx * r * 0.96).toFixed(1)} ${(y - ny * r * 0.96).toFixed(1)}Z`;
}

// Arc-length-preserving sweep stepping along tangent angle theta(u) with perpendicular normals.
function ribbonSweep(
  startX: number,
  startY: number,
  totalLen: number,
  steps: number,
  angleFn: (u: number) => number,
  widthFn: (u: number) => [number, number],
  clampY?: number,
): string {
  const ds = totalLen / steps;
  const upper: string[] = new Array(steps + 1);
  const lower: string[] = new Array(steps + 1);
  let x = startX;
  let y = startY;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const th = angleFn(u);
    const tx = -Math.cos(th);
    const ty = Math.sin(th);
    const nx = -ty; // points roughly upward for leftward-sweeping ribbons
    const ny = tx;
    const [topW, botW] = widthFn(u);
    const py = clampY !== undefined ? Math.min(clampY, y) : y;
    const uy = clampY !== undefined ? Math.min(clampY, py + ny * topW) : py + ny * topW;
    const ly = clampY !== undefined ? Math.min(clampY, py - ny * botW) : py - ny * botW;
    upper[i] = `${(x + nx * topW).toFixed(1)} ${uy.toFixed(1)}`;
    lower[steps - i] = `${(x - nx * botW).toFixed(1)} ${ly.toFixed(1)}`;
    if (i < steps) {
      x += tx * ds;
      y += ty * ds;
      if (clampY !== undefined && y > clampY - 4) y = clampY - 4;
    }
  }
  return `M${upper.join("L")}L${lower.join("L")}Z`;
}

// Sample points along an arc-length-preserving curve for split/shaded layers.
function sampleRibbon(
  startX: number,
  startY: number,
  totalLen: number,
  steps: number,
  angleFn: (u: number) => number,
  clampY?: number,
): Array<[number, number, number, number]> {
  const ds = totalLen / steps;
  const pts: Array<[number, number, number, number]> = new Array(steps + 1);
  let x = startX;
  let y = startY;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const th = angleFn(u);
    const tx = -Math.cos(th);
    const ty = Math.sin(th);
    const py = clampY !== undefined ? Math.min(clampY, y) : y;
    pts[i] = [x, py, -ty, tx];
    if (i < steps) {
      x += tx * ds;
      y += ty * ds;
      if (clampY !== undefined && y > clampY - 4) y = clampY - 4;
    }
  }
  return pts;
}

function buildSweepFromPts(
  pts: Array<[number, number, number, number]>,
  widthFn: (u: number) => [number, number],
  offsetFn?: (u: number) => number,
  clampY?: number,
): string {
  const n = pts.length - 1;
  const upper: string[] = new Array(n + 1);
  const lower: string[] = new Array(n + 1);
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const [x, y, nx, ny] = pts[i];
    const off = offsetFn ? offsetFn(u) : 0;
    const [topW, botW] = widthFn(u);
    const uy = y + ny * (off + topW);
    const ly = y + ny * (off - botW);
    upper[i] = `${(x + nx * (off + topW)).toFixed(1)} ${(clampY !== undefined ? Math.min(clampY, uy) : uy).toFixed(1)}`;
    lower[n - i] = `${(x + nx * (off - botW)).toFixed(1)} ${(clampY !== undefined ? Math.min(clampY, ly) : ly).toFixed(1)}`;
  }
  return `M${upper.join("L")}L${lower.join("L")}Z`;
}

function rumpHeight(t: number): number {
  return 247 - 24 * Math.sin(t) - 16 * Math.cos(2 * t - 0.15);
}

interface LimbRefs {
  fur: SVGPathElement;
  shade: SVGPathElement;
  paw: SVGGElement;
}

interface WolfRefs {
  limbs: LimbRefs[];
  tail: SVGPathElement;
  tailShade: SVGPathElement;
  tailHighlight: SVGPathElement;
  torso: SVGPathElement;
  torsoShade: SVGPathElement;
  neckBridge: SVGPathElement;
  neckBridgeShade: SVGPathElement;
  scarfBack: SVGPathElement;
  scarfFront: SVGPathElement;
  scarfShade: SVGPathElement;
  sprayLight: SVGPathElement;
  sprayCyan: SVGPathElement;
  sparksCyan: SVGPathElement;
  sparksWarm: SVGPathElement;
  speedLines: SVGPathElement;
  pawImpact: SVGPathElement;
  shadow: SVGEllipseElement;
  headGroups: SVGGElement[];
  jaw: SVGGElement;
  ruff: SVGGElement;
  earNear: SVGGElement;
  earFar: SVGGElement;
  eye: SVGGElement;
  eyeGlint: SVGPathElement;
}

function updateLimb(refs: LimbRefs, x: number, y: number, frame: number[], rear: boolean): [number, number, number] {
  const [a, b, c, d, e, rawY, rawAngle] = frame;
  // Gentle stance clamp prevents snapping while keeping toes cleanly on the snow surface.
  const angle = rawAngle < 0 ? 0 : rawAngle > 175 ? 175 : rawAngle;
  const rad = angle * DEG;
  const h = Math.min(rawY, 418);
  const f = Math.min(h, 428 - 10 * Math.cos(rad) - 21 * Math.sin(rad));
  const rTop = rear ? 42 : 31;
  const rMid = rear ? 21 : 17;
  const rLow = rear ? 11 : 10;
  const rPaw = rear ? 8.5 : 8;
  refs.fur.setAttribute(
    "d",
    segment(x, y, a, b, rTop, rMid, rear ? 1.12 : 1.06)
      + segment(a, b, c, d, rMid * 0.94, rLow, 1.04)
      + segment(c, d, e, f, rLow * 0.95, rPaw, 1.0),
  );
  refs.shade.setAttribute(
    "d",
    segmentShade(x, y, a, b, rTop, rMid)
      + segmentShade(a, b, c, d, rMid * 0.94, rLow),
  );
  refs.paw.setAttribute("transform", `translate(${e.toFixed(1)} ${f.toFixed(1)}) rotate(${angle.toFixed(1)})`);
  return [e, f, angle];
}

function draw(r: WolfRefs, phase: number, gust: number, clockSec: number) {
  const t = phase * TAU;
  const beat = phase * 12;

  // Dynamic spine coil & extension (expressive rotary gallop).
  const hip = 452 - 38 * Math.cos(t);
  const rump = rumpHeight(t);
  const shoulder = 668 + 20 * Math.cos(t - 0.45);
  const chest = 252 + 23 * Math.sin(t) - 18 * Math.cos(2 * t - 0.36);
  const arch = 22 * (1 - Math.cos(t + 0.18));
  const tuck = 12 * (1 - Math.cos(t + 0.05));

  const [lift, pitch, reach] = pose(neck, beat);
  const bob = lift + 5.5 * gust;
  const tilt = pitch + 2.4 * gust;

  // Asymmetric 4-beat canine rotary gallop offsets.
  const bFarHind = beat + 1.95;
  const bNearHind = beat;
  const bFarFront = beat + 2.10;
  const bNearFront = beat;

  // Subtle per-limb pelvic drive and scapula glide for organic shoulder/hip flow.
  const fhPose = pose(hind, bFarHind);
  const nhPose = pose(hind, bNearHind);
  const ffPose = pose(front, bFarFront);
  const nfPose = pose(front, bNearFront);

  const farHindSocketX = hip - 4 + 7 * Math.sin(bFarHind * TAU / 12);
  const nearHindSocketX = hip + 7 * Math.sin(bNearHind * TAU / 12);
  const farFrontSocketX = shoulder - 5 + 9 * Math.sin(bFarFront * TAU / 12 - 0.25);
  const nearFrontSocketX = shoulder + 9 * Math.sin(bNearFront * TAU / 12 - 0.25);

  const farHindPaw = updateLimb(r.limbs[0], farHindSocketX, rump + 2, fhPose, true);
  const farFrontPaw = updateLimb(r.limbs[1], farFrontSocketX, chest + 3, ffPose, false);
  const nearHindPaw = updateLimb(r.limbs[2], nearHindSocketX, rump, nhPose, true);
  const nearFrontPaw = updateLimb(r.limbs[3], nearFrontSocketX, chest, nfPose, false);

  // Arc-length-preserving fluid wolf tail (double harmonic wave + gust, clamped above snow).
  const hipVel = -24 * Math.cos(t) + 32 * Math.sin(2 * t - 0.15);
  const tailBaseX = hip - 26;
  const tailBaseY = rump - 8;
  const tailPts = sampleRibbon(
    tailBaseX,
    tailBaseY,
    256,
    28,
    (u) => {
      const lag = t - 3.9 * u;
      return -0.22 + 0.34 * Math.sin(2.6 * u)
        + u * (0.28 * Math.sin(lag + 1.1) + 0.13 * Math.sin(2 * lag - 0.3) + 0.004 * hipVel)
        - 0.20 * gust * u * u;
    },
    414,
  );
  // Crisp anime fur-tuft tapering profile along the plume.
  const tailWidth = (u: number): [number, number] => {
    const base = (16 + 22 * Math.sin(Math.pow(u, 0.85) * Math.PI)) * Math.pow(1 - Math.pow(u, 3.2), 0.72);
    const tuft = u > 0.35 && u < 0.86 ? 2.4 * Math.pow(Math.max(0, Math.sin(u * 20)), 2) : 0;
    return [base * 0.92 + tuft, base * 1.04];
  };
  r.tail.setAttribute("d", buildSweepFromPts(tailPts, tailWidth, undefined, 414));
  r.tailShade.setAttribute(
    "d",
    buildSweepFromPts(
      tailPts,
      (u) => {
        const [, b] = tailWidth(u);
        return [b * 0.06, b * 0.98];
      },
      (u) => {
        const [, b] = tailWidth(u);
        return -b * 0.42;
      },
      414,
    ),
  );
  r.tailHighlight.setAttribute(
    "d",
    buildSweepFromPts(
      tailPts.slice(1, 20),
      (u) => {
        const env = Math.sin(u * Math.PI);
        return [3.2 * env, 0.8 * env];
      },
      (u) => {
        const [top] = tailWidth(u * 0.7);
        return Math.max(2, top * 0.56);
      },
      410,
    ),
  );

  // Expressive sculpted torso with coiled arch & tucked flank.
  const midX = (hip + shoulder) * 0.5;
  r.torso.setAttribute(
    "d",
    `M${(hip - 46).toFixed(1)} ${(rump + 16).toFixed(1)}`
      + `Q${(hip - 62).toFixed(1)} ${(rump - 52).toFixed(1)} ${(hip + 26).toFixed(1)} ${(rump - 56).toFixed(1)}`
      + `C${(midX - 18).toFixed(1)} ${(rump - 56 - arch).toFixed(1)} ${(midX + 42).toFixed(1)} ${(chest - 50 - arch).toFixed(1)} ${(shoulder + 2).toFixed(1)} ${(chest - 66).toFixed(1)}`
      + `L${(shoulder + 66).toFixed(1)} ${(chest + 10).toFixed(1)}`
      + `Q${(shoulder + 34).toFixed(1)} ${(chest + 96).toFixed(1)} ${(shoulder - 54).toFixed(1)} ${(chest + 62).toFixed(1)}`
      + `Q${(midX - 12).toFixed(1)} ${(rump + 28 - arch * 0.75 - tuck).toFixed(1)} ${(hip + 2).toFixed(1)} ${(rump + 54).toFixed(1)}Z`,
  );
  r.torsoShade.setAttribute(
    "d",
    `M${(hip + 2).toFixed(1)} ${(rump + 54).toFixed(1)}`
      + `Q${(midX - 12).toFixed(1)} ${(rump + 28 - arch * 0.75 - tuck).toFixed(1)} ${(shoulder - 54).toFixed(1)} ${(chest + 62).toFixed(1)}`
      + `Q${(shoulder + 34).toFixed(1)} ${(chest + 96).toFixed(1)} ${(shoulder + 66).toFixed(1)} ${(chest + 10).toFixed(1)}`
      + `L${(shoulder - 22).toFixed(1)} ${(chest + 36).toFixed(1)}`
      + `Q${(midX + 26).toFixed(1)} ${(chest + 14 - arch * 0.85 - tuck).toFixed(1)} ${(hip + 34).toFixed(1)} ${(rump - 2).toFixed(1)}`
      + `L${(hip - 2).toFixed(1)} ${(rump + 24).toFixed(1)}Z`,
  );

  // Flexible neck-to-chest bridge keeps head/ruff seamlessly joined through full reach.
  const headAngle = tilt * DEG;
  const hCos = Math.cos(headAngle);
  const hSin = Math.sin(headAngle);
  const headJoinX = 700 + reach;
  const headJoinY = 230 + bob;
  r.neckBridge.setAttribute(
    "d",
    `M${(shoulder - 20).toFixed(1)} ${(chest - 58).toFixed(1)}`
      + `Q${(shoulder + 28).toFixed(1)} ${(chest - 72).toFixed(1)} ${(headJoinX + 18).toFixed(1)} ${(headJoinY - 46).toFixed(1)}`
      + `L${(headJoinX + 12).toFixed(1)} ${(headJoinY + 34).toFixed(1)}`
      + `Q${(shoulder + 38).toFixed(1)} ${(chest + 54).toFixed(1)} ${(shoulder - 16).toFixed(1)} ${(chest + 38).toFixed(1)}Z`,
  );
  r.neckBridgeShade.setAttribute(
    "d",
    `M${(shoulder - 16).toFixed(1)} ${(chest + 38).toFixed(1)}`
      + `Q${(shoulder + 38).toFixed(1)} ${(chest + 54).toFixed(1)} ${(headJoinX + 12).toFixed(1)} ${(headJoinY + 34).toFixed(1)}`
      + `L${(headJoinX + 4).toFixed(1)} ${(headJoinY + 8).toFixed(1)}`
      + `Q${(shoulder + 20).toFixed(1)} ${(chest + 14).toFixed(1)} ${(shoulder - 12).toFixed(1)} ${(chest + 8).toFixed(1)}Z`,
  );

  // Dynamic arc-length-preserving scarf ribbons flowing from the knot.
  const knotX = headJoinX - 18 * hCos + 42 * hSin;
  const knotY = headJoinY - 18 * hSin - 42 * hCos;
  const shortScarf = ribbonSweep(
    knotX,
    knotY + 3,
    244,
    24,
    (u) => {
      const wind = t - 5.2 * u + gust * u * 0.9 + 0.4;
      const env = 1 - Math.exp(-4.5 * u);
      return -0.02 + 0.08 * u + env * (0.25 * Math.sin(wind) + 0.09 * Math.sin(2 * wind + 0.5)) - 0.11 * gust * u;
    },
    (u) => {
      const env = Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.5);
      const w = (7.2 + 2.4 * env) * Math.pow(1 - Math.pow(u, 4.2), 0.72);
      return [w * 0.95, w * 0.95];
    },
  );
  const longPts = sampleRibbon(
    knotX,
    knotY,
    372,
    30,
    (u) => {
      const wind = t - 7.1 * u + gust * u * 1.15;
      const env = 1 - Math.exp(-4.5 * u);
      return -0.14 + 0.06 * u + env * (0.28 * Math.sin(wind) + 0.11 * Math.sin(2 * wind + 0.7)) - 0.13 * gust * u;
    },
  );
  const longWidth = (u: number): [number, number] => {
    const flare = 1 + 0.25 * Math.sin(Math.min(1, u * 1.8) * Math.PI);
    const w = 11.5 * flare * Math.pow(1 - Math.pow(u, 4.6), 0.78);
    return [w * 0.92, w * 1.0];
  };
  r.scarfBack.setAttribute("d", shortScarf);
  r.scarfFront.setAttribute("d", buildSweepFromPts(longPts, longWidth));
  r.scarfShade.setAttribute(
    "d",
    buildSweepFromPts(
      longPts,
      (u) => {
        const [, b] = longWidth(u);
        return [b * 0.1, b * 0.95];
      },
      (u) => {
        const [, b] = longWidth(u);
        return -b * 0.44;
      },
    ),
  );

  // Kinetic snow spray arcs emitted from ACTUAL toe-off coordinates.
  let lightSpray = "";
  let cyanSpray = "";
  let sparksC = "";
  let sparksW = "";
  const emitters: Array<[number, number, number]> = [
    [nearHindPaw[0], 0.14, 1.0],
    [farHindPaw[0], 0.31, 0.85],
    [nearFrontPaw[0], 0.56, 0.95],
  ];
  for (let eIdx = 0; eIdx < emitters.length; eIdx++) {
    const [emitX, offset, power] = emitters[eIdx];
    const age = (phase + offset) % 1;
    const baseX = Math.max(300, Math.min(790, emitX + (1 - age) * 18));
    // Swept crescent powder plumes.
    for (let i = 0; i < 6; i++) {
      const u = age * (1.08 + ((i * 7 + eIdx * 3) % 11) * 0.055);
      if (u >= 1) continue;
      const spread = (i * 43 + eIdx * 29) % 37;
      const x = baseX - age * (540 + i * 24 + spread * 1.5);
      const peak = (14 + ((i * 31 + eIdx * 17) % 62)) * power;
      const y = 426 - 4 * u * (1 - u) * peak;
      const tailLen = (1 - u) * (18 + (i % 4) * 9) * Math.min(1, u * 10);
      const thick = (1 - u) * (2.6 + (i % 3) * 1.4);
      const arc = `M${x.toFixed(1)} ${y.toFixed(1)}`
        + `Q${(x + tailLen * 0.45).toFixed(1)} ${(y - thick * 1.6).toFixed(1)} ${(x + tailLen).toFixed(1)} ${(y + 1.2).toFixed(1)}`
        + `Q${(x + tailLen * 0.5).toFixed(1)} ${(y + thick * 1.2).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}Z`;
      if ((i + eIdx) % 2 === 0) lightSpray += arc;
      else cyanSpray += arc;
    }
    // Crisp 4-point diamond ice-crystal sparks lifting off the snow crust.
    for (let j = 0; j < 4; j++) {
      const u = age * (0.95 + ((j * 13 + eIdx * 5) % 9) * 0.08);
      if (u >= 1) continue;
      const sx = baseX - age * (460 + j * 48) - j * 9;
      const sy = 425 - 4 * u * (1 - u) * (32 + ((j * 29 + eIdx * 19) % 66));
      const sz = (1 - u) * (3.5 + (j % 3) * 1.8) * Math.min(1, u * 14);
      const diamond = `M${sx.toFixed(1)} ${(sy - sz * 1.4).toFixed(1)}`
        + `L${(sx + sz * 0.55).toFixed(1)} ${sy.toFixed(1)}`
        + `L${sx.toFixed(1)} ${(sy + sz * 1.4).toFixed(1)}`
        + `L${(sx - sz * 0.55).toFixed(1)} ${sy.toFixed(1)}Z`;
      if (j === 2 && eIdx === 0) sparksW += diamond;
      else sparksC += diamond;
    }
  }
  r.sprayLight.setAttribute("d", lightSpray);
  r.sprayCyan.setAttribute("d", cyanSpray);
  r.sparksCyan.setAttribute("d", sparksC);
  r.sparksWarm.setAttribute("d", sparksW);

  // Subtle cyan paw-impact flash directly beneath whichever paws are on the snow.
  let impact = "";
  const stancePaws: Array<[number, number, number]> = [nearHindPaw, farHindPaw, nearFrontPaw, farFrontPaw];
  for (let i = 0; i < stancePaws.length; i++) {
    const [px, py, ang] = stancePaws[i];
    if (py >= 409 && ang < 18) {
      const w = 22 + (418 - py) * 0.8;
      impact += `M${(px - w).toFixed(1)} 427Q${px.toFixed(1)} 423 ${(px + w).toFixed(1)} 427Q${px.toFixed(1)} 429.5 ${(px - w).toFixed(1)} 427Z`;
    }
  }
  r.pawImpact.setAttribute("d", impact);

  // Razor-thin translucent anime slipstream streaks reacting to stride surges.
  const streakBase = [
    { y: 122, w: 128, phaseOff: 0.0, x0: 930 },
    { y: 196, w: 168, phaseOff: 0.37, x0: 980 },
    { y: 312, w: 146, phaseOff: 0.68, x0: 950 },
    { y: 382, w: 112, phaseOff: 0.19, x0: 900 },
  ];
  let streaks = "";
  for (let i = 0; i < streakBase.length; i++) {
    const st = streakBase[i];
    const u = (phase * 1.5 + st.phaseOff) % 1;
    const x = st.x0 - u * 960;
    const len = st.w * (0.75 + 0.35 * Math.sin(u * Math.PI));
    const sy = st.y + gust * (i - 1.5) * 4;
    const h = 1.4 * Math.sin(u * Math.PI);
    if (h < 0.15) continue;
    streaks += `M${x.toFixed(1)} ${sy.toFixed(1)}L${(x + len).toFixed(1)} ${(sy - h * 0.4).toFixed(1)}L${(x + len * 0.92).toFixed(1)} ${(sy + h).toFixed(1)}Z`;
  }
  r.speedLines.setAttribute("d", streaks);

  // Ground contact shadow synced with flight compression.
  r.shadow.setAttribute("cx", (544 + 88 * Math.sin(t - 0.12)).toFixed(1));
  r.shadow.setAttribute("rx", (170 - 34 * Math.cos(2 * t)).toFixed(1));
  r.shadow.setAttribute("opacity", (0.38 - 0.15 * Math.cos(2 * t)).toFixed(3));

  // Secondary head motion: jaw pant, ruff flare, phase-lagged ears, blink & eye glint.
  const jawAngle = 2.4 + 2.2 * Math.sin(t - 1.55) + gust * 1.2;
  r.jaw.setAttribute("transform", `rotate(${jawAngle.toFixed(2)} 799 226)`);

  const ruffAngle = 7.5 * Math.sin(t - 1.25) + 2.2 * gust;
  const ruffScale = 1 + 0.03 * Math.sin(t - 0.9);
  r.ruff.setAttribute("transform", `translate(694 219) rotate(${ruffAngle.toFixed(2)}) scale(${ruffScale.toFixed(3)} 1) translate(-694 -219)`);

  const nearEar = 10 * Math.sin(t - 1.35) + 4 * gust - 9;
  const farEar = 8.5 * Math.sin(t - 1.75) + 3.2 * gust - 7;
  r.earNear.setAttribute("transform", `rotate(${nearEar.toFixed(2)} 734 151)`);
  r.earFar.setAttribute("transform", `rotate(${farEar.toFixed(2)} 754 162)`);

  // Natural blink every ~4.6 seconds.
  const blinkPhase = clockSec % 4.6;
  const eyeScaleY = blinkPhase > 4.42 && blinkPhase < 4.56
    ? Math.max(0.08, Math.abs(blinkPhase - 4.49) / 0.07)
    : 1;
  r.eye.setAttribute("transform", `translate(806 193) scale(1 ${eyeScaleY.toFixed(3)}) translate(-806 -193)`);

  const glintOp = eyeScaleY > 0.7 ? (0.45 + 0.55 * Math.max(0, Math.sin(t - 0.3))) : 0;
  r.eyeGlint.setAttribute("opacity", glintOp.toFixed(2));

  const headPose = `translate(${reach.toFixed(1)} ${bob.toFixed(1)}) rotate(${tilt.toFixed(2)} 700 230)`;
  for (let i = 0; i < r.headGroups.length; i++) {
    r.headGroups[i].setAttribute("transform", headPose);
  }
}

export function Wolf() {
  const ref = useRef<SVGGElement>(null);

  useLayoutEffect(() => {
    const wolf = ref.current!;
    const sky = wolf.closest(".sky")!;
    const tracks = sky.querySelector(".tracks")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");

    // Cache all SVG node references once to avoid per-frame DOM queries.
    const limbGroups = wolf.querySelectorAll<SVGGElement>("[data-limb]");
    const limbs: LimbRefs[] = [];
    limbGroups.forEach((g) => {
      const ch = g.children;
      limbs.push({
        fur: ch[0] as SVGPathElement,
        shade: ch[1] as SVGPathElement,
        paw: ch[2] as SVGGElement,
      });
    });

    const refs: WolfRefs = {
      limbs,
      tail: wolf.querySelector<SVGPathElement>("[data-part='tail']")!,
      tailShade: wolf.querySelector<SVGPathElement>("[data-part='tail-shade']")!,
      tailHighlight: wolf.querySelector<SVGPathElement>("[data-part='tail-hi']")!,
      torso: wolf.querySelector<SVGPathElement>("[data-part='torso']")!,
      torsoShade: wolf.querySelector<SVGPathElement>("[data-part='torso-shade']")!,
      neckBridge: wolf.querySelector<SVGPathElement>("[data-part='neck']")!,
      neckBridgeShade: wolf.querySelector<SVGPathElement>("[data-part='neck-shade']")!,
      scarfBack: wolf.querySelector<SVGPathElement>("[data-part='scarf-back']")!,
      scarfFront: wolf.querySelector<SVGPathElement>("[data-part='scarf-front']")!,
      scarfShade: wolf.querySelector<SVGPathElement>("[data-part='scarf-shade']")!,
      sprayLight: wolf.querySelector<SVGPathElement>("[data-part='spray-light']")!,
      sprayCyan: wolf.querySelector<SVGPathElement>("[data-part='spray-cyan']")!,
      sparksCyan: wolf.querySelector<SVGPathElement>("[data-part='sparks-cyan']")!,
      sparksWarm: wolf.querySelector<SVGPathElement>("[data-part='sparks-warm']")!,
      speedLines: wolf.querySelector<SVGPathElement>("[data-part='speed-lines']")!,
      pawImpact: wolf.querySelector<SVGPathElement>("[data-part='paw-impact']")!,
      shadow: wolf.querySelector<SVGEllipseElement>("[data-part='shadow']")!,
      headGroups: Array.from(wolf.querySelectorAll<SVGGElement>("[data-head]")),
      jaw: wolf.querySelector<SVGGElement>("[data-jaw]")!,
      ruff: wolf.querySelector<SVGGElement>("[data-ruff]")!,
      earNear: wolf.querySelector<SVGGElement>("[data-ear]")!,
      earFar: wolf.querySelector<SVGGElement>("[data-ear-far]")!,
      eye: wolf.querySelector<SVGGElement>("[data-eye]")!,
      eyeGlint: wolf.querySelector<SVGPathElement>("[data-eye-glint]")!,
    };

    let frame = 0;
    let ground: Animation | undefined;
    let stride = 528;

    function run() {
      // Ground travels 1000 units per loop, wolf covers 600 units per stride -> locked ratio 0.6.
      if (!ground || ground.playState === "idle") {
        ground = tracks.getAnimations()[0];
        stride = Number(ground?.effect?.getTiming().duration ?? 880) * 0.6;
      }
      const elapsed = Number(ground?.currentTime ?? 0);
      const phase = ((elapsed % stride) + stride) % stride / stride;
      const gust = Math.sin(elapsed * TAU / (4.6 * stride));
      draw(refs, phase, gust, elapsed * 0.001);
      frame = requestAnimationFrame(run);
    }

    function sync() {
      cancelAnimationFrame(frame);
      if (reduced.matches) {
        // Expressive mid-extension pose for reduced motion users.
        draw(refs, 0.04, 0.15, 0);
      } else if (!sky.matches(".paused,.offscreen")) {
        ground = undefined;
        run();
      }
    }

    const observer = new MutationObserver(sync);
    observer.observe(sky, { attributes: true, attributeFilter: ["class"] });
    reduced.addEventListener("change", sync);
    sync();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener("change", sync);
    };
  }, []);

  return (
    <g ref={ref} transform="rotate(-7 500 430)">
      <ellipse data-part="shadow" cy="430" ry="6.5" fill="#133a6b" />
      <path data-part="paw-impact" fill="#90f9ff" opacity=".62" />
      <path data-part="speed-lines" fill="var(--streak)" opacity=".36" />
      <path data-part="spray-light" fill="#e8fdff" opacity=".88" />
      <path data-part="spray-cyan" fill="#89efff" opacity=".76" />
      <path data-part="sparks-cyan" fill="#a9f9ff" opacity=".92" />
      <path data-part="sparks-warm" fill="#ffbe72" opacity=".9" />

      <Limb far />
      <Limb far />

      <path data-part="tail" fill="#fffdf6" />
      <path data-part="tail-shade" fill="#98bbf1" />
      <path data-part="tail-hi" fill="#ffffff" opacity=".85" />

      <path data-part="torso" fill="#fffdf6" />
      <path data-part="torso-shade" fill="#98bbf1" />

      <path data-part="neck" fill="#fffdf6" />
      <path data-part="neck-shade" fill="#98bbf1" />

      <Limb />
      <Limb />

      <g data-head="">
        <g data-ruff="">
          <path fill="#fffdf6" d="M573 222L640 184L618 185L708 156L752 246L672 300L686 274L634 288L659 250Z" />
          <path fill="#98bbf1" d="M636 246L704 212L712 260L662 280L678 249Z" />
        </g>
      </g>

      <path data-part="scarf-back" fill="#d43915" />
      <path data-part="scarf-front" fill="#ff7419" />
      <path data-part="scarf-shade" fill="#db3d14" />

      <g data-head="">
        <g data-ear-far="">
          <path fill="#6d99da" d="M754 170L742 117L798 162Z" />
          <path fill="#182f60" d="M755 151L747 126L774 152Z" />
        </g>
        <g data-jaw="">
          <path fill="#142753" d="M791 209L870 225L854 241L791 239Z" />
          <path fill="#98bbf1" d="M788 225L862 235L848 245L783 243Z" />
        </g>
        <path fill="#fffdf6" d="M675 196L735 155Q794 140 826 190L886 208L875 227L856 231L808 222L748 262L759 245L685 254L711 230L674 229L700 209Z" />
        <path fill="#98bbf1" d="M685 254L752 204L802 222L785 227L801 233L748 262L759 245Z" />
        <g data-ear="">
          <path fill="#fffdf6" d="M726 175L694 99Q742 115 767 163Z" />
          <path fill="#142753" d="M720 151L695 100L748 139L719 128Z" />
        </g>
        <path fill="#142753" d="M858 200L887 207L878 223L868 221ZM807 222L873 226L855 232Z" />
        <g data-eye="">
          <path fill="#142753" d="M776 173L815 189L823 204L799 197Z" />
          <path fill="#13f5ff" d="M795 185L813 191L818 199L803 195Z" />
          <path data-eye-glint="" fill="#e8ffff" d="M799 187L807 190L804 193L798 190Z" />
        </g>
        <path fill="#ff6816" d="M686 168Q715 228 755 266L727 286Q679 239 665 182Z" />
        <path fill="#cf3717" d="M665 182L687 211L708 251Z" />
        <path fill="#ff9837" d="M674 176L696 206L685 212L668 188Z" />
      </g>
    </g>
  );
}

function Limb({ far }: { far?: boolean }) {
  return (
    <g data-limb="" fill={far ? "#739fdf" : "#fffdf6"}>
      <path />
      <path fill={far ? "#4d74b7" : "#98bbf1"} opacity={far ? ".48" : ".58"} />
      <path d="M-10 -5Q-5 -13 6 -10L18 -7Q25 -4 24 5L21 10H-4Q-13 9 -10 -5Z" />
    </g>
  );
}
