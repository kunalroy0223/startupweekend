"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

const W = 380;
const H = 220;
const GREEN = "#39c463";
const START = { x: 203, y: 111 };
const REST_ANGLE = -0.58;
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;

type Point = { x: number; y: number };
type Pose = Point & { angle: number; scale: number; alpha: number };
type Curve = [Point, Point, Point, Point];
type PathSample = { distance: number; segment: number; t: number };
type FlightPath = { curves: Curve[]; samples: PathSample[]; length: number };
type Bridge = { path: FlightPath; scale: number; dpr: number };
type DotMetrics = { advance: number; dx: number; dy: number; ascent: number; descent: number };

const smoothstep = (t: number) => t * t * (3 - 2 * t);
const smootherstep = (t: number) => t ** 3 * (t * (t * 6 - 15) + 10);

const INTRO_DELAY = 1.5;
const INTRO_DURATION = 3.2;

function cubic(curve: Curve, t: number): Point {
  const [a, b, c, d] = curve;
  const u = 1 - t;
  return {
    x: u ** 3 * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t ** 3 * d.x,
    y: u ** 3 * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t ** 3 * d.y,
  };
}

/** Cache arc lengths so the rocket moves smoothly across both Bézier segments. */
function makePath(curves: Curve[]): FlightPath {
  const samples: PathSample[] = [{ distance: 0, segment: 0, t: 0 }];
  let previous = curves[0][0];
  let length = 0;
  curves.forEach((curve, segment) => {
    for (let i = 0; i <= 80; i++) {
      const t = i / 80;
      const point = cubic(curve, t);
      length += Math.hypot(point.x - previous.x, point.y - previous.y);
      samples.push({ distance: length, segment, t });
      previous = point;
    }
  });
  return { curves, samples, length };
}

function samplePath(path: FlightPath, fraction: number) {
  const distance = path.length * clamp(fraction, 0, 1);
  let left = 0, right = path.samples.length - 1;
  while (left + 1 < right) {
    const middle = (left + right) >> 1;
    if (path.samples[middle].distance < distance) left = middle;
    else right = middle;
  }
  const a = path.samples[left], b = path.samples[right];
  const u = b.distance > a.distance ? (distance - a.distance) / (b.distance - a.distance) : 1;
  const curve = path.curves[b.segment];
  const t = mix(a.segment === b.segment ? a.t : 0, b.t, u);
  return cubic(curve, t);
}

function flightPose(path: FlightPath, fraction: number, scale: number, finalSize = 1): Pose {
  const distance = smoothstep(fraction);
  const q = samplePath(path, distance);
  const a = samplePath(path, Math.max(0, distance - .002));
  const b = samplePath(path, Math.min(1, distance + .002));
  const heading = Math.atan2(b.y - a.y, b.x - a.x);

  // One uninterrupted, differentiable growth curve. Most enlargement takes
  // place after the rocket has passed the dialogue bubbles.
  const growth = smootherstep(fraction ** 2);
  const settle = smoothstep(clamp((fraction - .85) / .15, 0, 1));
  return {
    ...q,
    angle: mix(clamp(heading, -1.25, 1.25), REST_ANGLE, settle),
    scale: mix(.08, finalSize, growth) * scale,
    alpha: smoothstep(clamp(fraction * 10, 0, 1)),
  };
}

/** Fit the actual angled silhouette, not the transparent canvas box. All
 * inputs and outputs use CSS pixels in the hero's coordinate system. */
type LayoutRect = { left: number; top: number; right: number; bottom: number };
type CompactLayout = { center: Point; artworkScale: number };

const silhouette = [
  [122, 0], [90, -24], [35, -34], [-54, -34], [-96, -51],
  [-115, -22], [-153, -10], [-153, 10], [-115, 22],
  [-96, 51], [-54, 34], [35, 34], [90, 24],
].map(([x, y]) => ({
  x: x * Math.cos(REST_ANGLE) - y * Math.sin(REST_ANGLE),
  y: x * Math.sin(REST_ANGLE) + y * Math.cos(REST_ANGLE),
}));
const silhouetteBounds = {
  left: Math.min(...silhouette.map(p => p.x)),
  right: Math.max(...silhouette.map(p => p.x)),
  top: Math.min(...silhouette.map(p => p.y)),
  bottom: Math.max(...silhouette.map(p => p.y)),
};

// Separating axis test. The shape is conservative around the fins and flame,
// allowing the transparent corner of the canvas to sit beside the CTA.
function overlapsRocket(center: Point, size: number, rect: LayoutRect, margin: number) {
  const poly = silhouette.map(p => ({ x: center.x + p.x * size, y: center.y + p.y * size }));
  const corners = [
    { x: rect.left - margin, y: rect.top - margin },
    { x: rect.right + margin, y: rect.top - margin },
    { x: rect.right + margin, y: rect.bottom + margin },
    { x: rect.left - margin, y: rect.bottom + margin },
  ];
  const axes = [{ x: 1, y: 0 }, { x: 0, y: 1 },
    ...poly.map((p, i) => {
      const q = poly[(i + 1) % poly.length];
      return { x: p.y - q.y, y: q.x - p.x };
    })];
  return axes.every(axis => {
    const a = poly.map(p => p.x * axis.x + p.y * axis.y);
    const b = corners.map(p => p.x * axis.x + p.y * axis.y);
    return Math.max(...a) >= Math.min(...b) && Math.max(...b) >= Math.min(...a);
  });
}

function fitCompactRocket(
  bounds: LayoutRect,
  headline: LayoutRect,
  cook: LayoutRect,
  ticket: LayoutRect | undefined,
  bubbles: LayoutRect[],
  railTop: number,
): CompactLayout {
  const width = bounds.right - bounds.left;
  const tablet = width >= 620;
  // Aim for a hero-sized illustration on tablets, but keep a more modest
  // silhouette on phones. The ratio refers to the rendered rocket itself.
  const visibleWidth = Math.min(tablet ? 340 : 184, width * (tablet ? .37 : .47));
  const span = silhouetteBounds.right - silhouetteBounds.left;
  const desiredScale = visibleWidth / span;
  const targetY = tablet
    ? headline.top + (headline.bottom - headline.top) * .80 + 14
    : cook.bottom + 26;
  const lower = Math.min(bounds.bottom + 10, railTop - 12);
  const obstacles = [headline, cook, ...bubbles, ...(ticket ? [ticket] : [])];
  const margin = tablet ? 12 : 8;
  let best: CompactLayout | undefined;
  let score = Infinity;
  // Try the full size first, and shrink only when the real content leaves
  // insufficient room, e.g. a 320 px phone or a short landscape viewport.
  for (let k = 0; k <= 14; k++) {
    const shrinkPenalty = k * (tablet ? 7 : 8);
    if (shrinkPenalty >= score) break;
    const size = desiredScale * (1 - k * .035);
    const right = bounds.right - margin - silhouetteBounds.right * size;
    const minY = bounds.top + margin - silhouetteBounds.top * size;
    const maxY = lower - margin - silhouetteBounds.bottom * size;
    if (maxY < minY) continue;
    const preferred = clamp(targetY, minY, maxY);
    for (let delta = 0; delta <= 120; delta += 3) {
      for (const sign of delta === 0 ? [1] : [1, -1]) {
        const y = preferred + delta * sign;
        if (y < minY || y > maxY) continue;
        const center = { x: right, y };
        if (center.x + silhouetteBounds.left * size < bounds.left + margin) continue;
        if (obstacles.some(r => overlapsRocket(center, size, r, margin))) continue;
        // Penalize shrinkage and displacement; never push the art down
        // when a slightly smaller rocket would keep the group together.
        const cost = shrinkPenalty + Math.abs(y - targetY) * .75;
        if (cost < score) { score = cost; best = { center, artworkScale: size }; }
      }
    }
  }
  if (best) return best;
  // For exceptionally tight layouts put a small silhouette in the free
  // area to the right of the CTA, rather than overlapping it.
  const available = Math.max(26, bounds.right - (ticket?.right ?? bounds.left) - 2 * margin);
  const size = Math.min(desiredScale, available / span,
    Math.max(.08, (lower - bounds.top - 2 * margin) /
      (silhouetteBounds.bottom - silhouetteBounds.top)));
  const center = {
    x: bounds.right - margin - silhouetteBounds.right * size,
    y: clamp(targetY, bounds.top + margin - silhouetteBounds.top * size,
      lower - margin - silhouetteBounds.bottom * size),
  };
  return { center, artworkScale: size };
}

/** Same down-then-up scoop as desktop, adapted to the measured space above
 * the CTA. Arc-length sampling still controls the motion and dot spacing. */
function compactScoop(origin: Point, end: Point, bottom: number, obstacles: LayoutRect[]): Curve[] {
  const span = Math.max(8, end.x - origin.x);
  const topValley = Math.max(origin.y, end.y) + Math.max(9, span * .085);
  const idealDepth = Math.min(bottom - 4, Math.max(origin.y + span * .18, end.y + span * .10, topValley));
  let best: Curve[] | undefined;
  let bestCost = Infinity;
  // Fit the valley in the gap rather than introducing a different path
  // on narrow phones. Both halves share a horizontal tangent at the scoop.
  for (const t of [.5, .57, .64, .72, .8, .88]) {
    for (const depth of [idealDepth, idealDepth + 7, idealDepth + 14, topValley]) {
      const vy = Math.max(Math.max(origin.y, end.y) + 5, Math.min(bottom - 3, depth));
      const valley = { x: origin.x + span * t, y: vy };
      const a = valley.x - origin.x;
      const b = end.x - valley.x;
      const tangent = Math.min(a, b) * .34;
      const exit = Math.min(b * .36, (vy - end.y) / Math.tan(-REST_ANGLE) * .78);
      for (const bend of [.32, .56, .78]) {
        const curves: Curve[] = [
          [origin, { x: origin.x + a * bend, y: origin.y + (vy - origin.y) * .28 },
            { x: valley.x - tangent, y: valley.y }, valley],
          [valley, { x: valley.x + tangent, y: valley.y },
            { x: end.x - exit, y: end.y + exit * Math.tan(-REST_ANGLE) }, end],
        ];
        let collision = 0;
        for (const curve of curves) {
          for (let i = 1; i < 30; i++) {
            const p = cubic(curve, i / 30);
            if (obstacles.some(r => p.x > r.left - 3 && p.x < r.right + 3 &&
              p.y > r.top - 3 && p.y < r.bottom + 3)) collision++;
          }
        }
        const cost = collision * 100 + Math.abs(t-.5)*25 + Math.abs(vy-idealDepth) + bend*3;
        if (cost < bestCost) { bestCost = cost; best = curves; }
      }
    }
  }
  return best!;
}

// Bound the whole silhouette, including the idle exhaust, while dragging.
function keepInFrame(x: number, y: number, angle: number, size: number): Point {
  const outline = [[122, 0], [35, -33], [35, 33], [-96, -51], [-96, 51], [-102, -23], [-102, 23], [-153, 0], [-145, -12], [-145, 12]];
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const pts = outline.map(([a, b]) => ({
    x: size * (a * cos - b * sin),
    y: size * (a * sin + b * cos),
  }));
  return {
    x: clamp(x, 5 - Math.min(...pts.map(p => p.x)), W - 5 - Math.max(...pts.map(p => p.x))),
    y: clamp(y, 5 - Math.min(...pts.map(p => p.y)), H - 5 - Math.max(...pts.map(p => p.y))),
  };
}


type V3 = [number, number, number];
type Material = {
  color: V3;
  specular: number;
  gloss: number;
  metallic?: number;
};
type Vertex = { position: V3; normal: V3 };
type ScreenVertex = { x: number; y: number; z: number; color: V3 };

// A restrained aerospace palette: satin ceramic composite, anodised
// emerald accents, brushed titanium and a dark, smoked viewport.
const ceramic: Material = { color: [218, 228, 224], specular: 29, gloss: 23 };
const enamel: Material = { color: [13, 152, 82], specular: 48, gloss: 32, metallic: .35 };
const noseEnamel: Material = { color: [10, 153, 80], specular: 70, gloss: 26, metallic: .5 };
const bevel: Material = { color: [30, 89, 68], specular: 42, gloss: 34, metallic: .6 };
const alloy: Material = { color: [143, 160, 164], specular: 92, gloss: 37, metallic: .85 };
const graphite: Material = { color: [42, 50, 55], specular: 60, gloss: 29, metallic: .65 };
const nozzleInterior: Material = { color: [13, 22, 24], specular: 12, gloss: 19 };
const seam: Material = { color: [125, 145, 142], specular: 28, gloss: 25, metallic: .4 };
const glass: Material = { color: [10, 27, 34], specular: 105, gloss: 43, metallic: .2 };
const hatch: Material = { color: [118, 139, 135], specular: 23, gloss: 25, metallic: .4 };
const spriteCache = new Map<number, HTMLCanvasElement>();
const subtract = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit3 = (a: V3): V3 => {
  const n = Math.hypot(...a) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
};
const keyLight = unit3([-.37, -.76, .87]);
const keyHalf = unit3([keyLight[0], keyLight[1], keyLight[2] + 1]);
const fillLight = unit3([.35, .48, .8]);
const rimLight = unit3([.1, .8, -.42]);
const reflectionHalf = unit3([.4, .62, 1.85]);
const noseHalf = unit3([.66, -.49, 1.85]);

/** Smooth, depth-tested 3D render. Vertex normals and a per-pixel depth
 * buffer eliminate the faceting and intersecting-fin artifacts without
 * adding a WebGL context or a 3D dependency. Cached at 3x resolution. */
function rocketSprite(index: number) {
  const existing = spriteCache.get(index);
  if (existing) return existing;
  const sprite = document.createElement("canvas");
  const dpr = 3;
  const width = sprite.width = 254 * dpr;
  const height = sprite.height = 142 * dpr;
  const g = sprite.getContext("2d");
  if (!g) return sprite;
  const image = g.createImageData(width, height);
  const pixels = image.data;
  const depth = new Float32Array(width * height);
  depth.fill(-Infinity);
  const roll = index * .023;
  const yaw = .19;
  const cr = Math.cos(roll), sr = Math.sin(roll);
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  function project(p: V3): V3 {
    const y = p[1] * cr - p[2] * sr;
    const z = p[1] * sr + p[2] * cr;
    return [p[0] * cy + z * sy, y, -p[0] * sy + z * cy];
  }
  function lit(normal: V3, material: Material, position: V3): V3 {
    const n = unit3(project(normal));
    const key = Math.max(0, dot3(n, keyLight));
    const fill = Math.max(0, dot3(n, fillLight));
    const rim = Math.max(0, dot3(n, rimLight));
    const fresnel = (1 - clamp(n[2], 0, 1)) ** 4;
    const brightness = .27 + key * .71 + fill * .24 + rim * .12;
    // A broad studio reflection with gently varying longitudinal falloff
    // makes the smooth composite skin read as a finished manufactured part.
    const softbox = material === ceramic
      ? 12 * Math.exp(-(((n[1]+.42)/.18)**2)) * Math.exp(-(((position[0]+12)/68)**4)) * Math.max(0,n[2])
      : 0;
    const spec = softbox + material.specular * (
      Math.pow(Math.max(0, dot3(n, keyHalf)), material.gloss) +
      .28 * Math.pow(Math.max(0, dot3(n, reflectionHalf)), material.gloss * .52) +
      (material === noseEnamel ? .72 : .18) * Math.pow(Math.max(0, dot3(n, noseHalf)), material.gloss * .8)
    );
    const edge = fresnel * (material.metallic ? 26 : 13) + rim * 8;
    // Cool studio rim on the titanium and a very light green environment
    // reflection in the underside; never an outline or a neon painted edge.
    const bounce = Math.max(0, n[1]) * Math.max(0, n[2]) * 8 + 9 * Math.exp(-(((position[0]+95)/19)**2)) * Math.max(0,-n[0]);
    return [
      clamp(material.color[0] * brightness + spec + edge * .52, 0, 255),
      clamp(material.color[1] * brightness + spec * .98 + edge + bounce, 0, 255),
      clamp(material.color[2] * brightness + spec + edge * .96 + bounce * .23, 0, 255),
    ];
  }

  function screen(v: Vertex, material: Material): ScreenVertex {
    const [x, y, z] = project(v.position);
    return { x: (x + 128) * dpr, y: (y + 71) * dpr, z, color: lit(v.normal, material, v.position) };
  }

  function triangle(a: ScreenVertex, b: ScreenVertex, c: ScreenVertex, cull = false) {
    const det = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y);
    if (Math.abs(det) < .00001 || (cull && det < 0)) return;
    const minX = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x)));
    const maxX = Math.min(width - 1, Math.ceil(Math.max(a.x, b.x, c.x)));
    const minY = Math.max(0, Math.floor(Math.min(a.y, b.y, c.y)));
    const maxY = Math.min(height - 1, Math.ceil(Math.max(a.y, b.y, c.y)));
    const ax = (b.y - c.y) / det, ay = (c.x - b.x) / det;
    const bx = (c.y - a.y) / det, by = (a.x - c.x) / det;
    for (let y = minY; y <= maxY; y++) {
      const py = y + .5 - c.y;
      let wa = ax * (minX + .5 - c.x) + ay * py;
      let wb = bx * (minX + .5 - c.x) + by * py;
      for (let x = minX; x <= maxX; x++, wa += ax, wb += bx) {
        const wc = 1 - wa - wb;
        if (wa < -1e-5 || wb < -1e-5 || wc < -1e-5) continue;
        const z = wa * a.z + wb * b.z + wc * c.z;
        const i = y * width + x;
        if (z <= depth[i]) continue;
        depth[i] = z;
        const offset = i * 4;
        pixels[offset] = wa * a.color[0] + wb * b.color[0] + wc * c.color[0];
        pixels[offset + 1] = wa * a.color[1] + wb * b.color[1] + wc * c.color[1];
        pixels[offset + 2] = wa * a.color[2] + wb * b.color[2] + wc * c.color[2];
        pixels[offset + 3] = 255;
      }
    }
  }

  type Profile = Array<[number, number]>;
  // Interpolate the radius along a turned profile with slope-limited Hermite
  // segments: the nose has a continuous curve, not stacked conical facets.
  function profileSamples(profile: Profile) {
    const slopes = profile.map(([x, r], i) => {
      const prev = profile[i - 1], next = profile[i + 1];
      if (!prev) return (next[1] - r) / (next[0] - x);
      if (!next) return (r - prev[1]) / (x - prev[0]);
      const a = (r - prev[1]) / (x - prev[0]), b = (next[1] - r) / (next[0] - x);
      return a * b > 0 ? 2 * a * b / (a + b) : 0;
    });
    const samples: Array<{ x: number; r: number; slope: number }> = [];
    for (let k = 0; k < profile.length - 1; k++) {
      const [x0,r0] = profile[k], [x1,r1] = profile[k + 1];
      const span = x1 - x0;
      const count = Math.max(2, Math.ceil(span / 3));
      for (let i = 0; i < count; i++) {
        const t = i / count, t2 = t*t, t3 = t2*t;
        const r = (2*t3-3*t2+1)*r0 + (t3-2*t2+t)*span*slopes[k]
          + (-2*t3+3*t2)*r1 + (t3-t2)*span*slopes[k+1];
        const slope = ((6*t2-6*t)*r0 + (3*t2-4*t+1)*span*slopes[k]
          + (-6*t2+6*t)*r1 + (3*t2-2*t)*span*slopes[k+1]) / span;
        samples.push({ x: mix(x0,x1,t), r: Math.max(.01,r), slope });
      }
    }
    const last = profile.at(-1)!;
    samples.push({x:last[0],r:Math.max(.01,last[1]),slope:slopes.at(-1)!});
    return samples;
  }
  const bodyBasis: [V3,V3,V3] = [[1,0,0],[0,1,0],[0,0,1]];
  function turn(profile: Profile, materialAt: (x:number) => Material, origin: V3 = [0,0,0], basis = bodyBasis, oval: [number,number] = [1,1]) {
    const [axis,u,v] = basis;
    const segments = 80;
    const samples = profileSamples(profile);
    function ring(sample: (typeof samples)[number], material: Material) {
      return Array.from({length:segments+1},(_,i) => {
        const angle = i/segments*Math.PI*2, ca=Math.cos(angle), sa=Math.sin(angle);
        const radial: V3 = [u[0]*ca*oval[0]+v[0]*sa*oval[1],u[1]*ca*oval[0]+v[1]*sa*oval[1],u[2]*ca*oval[0]+v[2]*sa*oval[1]];
        const position = origin.map((o,j)=>o+axis[j]*sample.x+radial[j]*sample.r) as V3;
        const normal = u.map((n,j)=>n*ca/oval[0]+v[j]*sa/oval[1]-axis[j]*sample.slope) as V3;
        return screen({position,normal},material);
      });
    }
    let previous: ScreenVertex[] | undefined;
    let previousMaterial: Material | undefined;
    for (let k=0;k<samples.length-1;k++) {
      const material = materialAt((samples[k].x+samples[k+1].x)/2);
      const a = material === previousMaterial && previous ? previous : ring(samples[k],material);
      const b = ring(samples[k+1],material);
      for (let i=0;i<segments;i++) {
        triangle(a[i],a[i+1],b[i+1],true);
        triangle(a[i],b[i+1],b[i],true);
      }
      previous=b;
      previousMaterial=material;
    }
  }

  // Sleek, long ogive and a cylindrical barrel rather than the
  // exaggerated bulging cartoon body. Original nose/exhaust endpoints
  // and fin envelope are retained, so the flight geometry is unaffected.
  // A compact nozzle with a dark recessed opening and narrow machined lips.
  turn([[-104,.01],[-103.8,15.8],[-103.2,18.4],[-102.6,20.5],[-101.5,21.8],[-100,21.5],[-97,20.7],[-94,19.7],[-92,19],[-88,20]], 
    x=>x < -103.2 ? nozzleInterior : x < -100 ? alloy : graphite);
  turn([[-88,20],[-85,21.5],[-81,25],[-78,27.2],[-76,27.9],[-74,28.5]], x=>x < -85 ? graphite : alloy);
  turn([[-74,28.5],[-73,28.8],[-71,29.2],[-68,29.5],[-65,29.7],[-60,30.1],[-38,31.1],[-25,31.3],[-24.4,31.3],[-12,31.3],[12,31.3],[30,30.8],[44,28.8],[57,26.1],[70,22.1],[82,17.4],[82.65,17.1],[94,12.1],[105,6.8],[114,2.8],[118.5,.95],[120,.01]],
    x=>x < -73 ? graphite : x < -68 ? enamel : x >= -25 && x < -24.4 ? seam : x < 82 ? ceramic : x < 82.65 ? seam : noseEnamel);

  function polygon(points: V3[], normal: V3, material: Material) {
    const vertices=points.map(position=>screen({position,normal},material));
    for(let i=1;i<vertices.length-1;i++) triangle(vertices[0],vertices[i],vertices[i+1]);
  }
  function flatFace(points: V3[], material: Material) {
    const normal=unit3(cross3(subtract(points[1],points[0]),subtract(points[2],points[0])));
    polygon(points,normal,material);
  }

  // Swept, thinner stabilisers: anodised composite with a small
  // chamfer. Preserve the outer extents, but integrate the roots into the
  // barrel rather than leaving separate chunky paddle-like wings.
  for (const theta of [-.95,-.95+Math.PI*2/3,-.95+Math.PI*4/3]) {
    const outline = [[-31,29],[-65,43],[-86,55],[-94,54],[-91,29],[-74,26]];
    const cx=-76, rr=39;
    const layer=(offset:number,inset:number)=>outline.map(([x,r]):V3=>{
      const xx=mix(x,cx,inset), rad=mix(r,rr,inset);
      // Fin thickness tapers towards the tip.
      const thick=offset*mix(1,.5,clamp((r-27)/28,0,1));
      return [xx,rad*Math.cos(theta)-thick*Math.sin(theta),rad*Math.sin(theta)+thick*Math.cos(theta)];
    });
    const edgeA=layer(-.7,0),edgeB=layer(.7,0);
    const a=layer(-1.65,.065),b=layer(1.65,.065);
    const side: V3=[0,-Math.sin(theta),Math.cos(theta)];
    // Slight spanwise camber creates a soft reflected highlight across
    // each fin, rather than the uniform flat colour of a plastic toy.
    const finFace=(points:V3[],sign:number)=>{
      const vertices=points.map(position=>{
        const tip=clamp((Math.hypot(position[1],position[2])-28)/27,0,1);
        const radial:V3=[0,Math.cos(theta),Math.sin(theta)];
        const normal=unit3(side.map((n,j)=>sign*n + radial[j]*(.06+.24*tip) + (j===0 ? .12*(1-tip) : 0)) as V3);
        return screen({position,normal},enamel);
      });
      for(let i=1;i<vertices.length-1;i++) triangle(vertices[0],vertices[i],vertices[i+1]);
    };
    finFace(a,-1);
    finFace(b,1);
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      flatFace([a[i],a[j],edgeA[j],edgeA[i]],bevel);
      flatFace([edgeA[i],edgeA[j],edgeB[j],edgeB[i]],alloy);
      flatFace([edgeB[i],edgeB[j],b[j],b[i]],bevel);
    }
  }

  // Minimal flush service vents on the curved barrel. Fine, deliberately
  // low-contrast material details add scale without distracting from the form.
  const barrelRadius = (x: number) => x <= -38 ? mix(30.1,31.1,clamp((x+60)/22,0,1)) : mix(31.1,31.3,clamp((x+38)/13,0,1));
  function vent(x0: number, x1: number, angle: number) {
    const point=(x:number,t:number):Vertex=>{
      const radial:V3=[0,Math.cos(t),Math.sin(t)];
      const r=barrelRadius(x)+.28;
      return {position:[x,r*radial[1],r*radial[2]],normal:radial};
    };
    const corners=[point(x0,angle-.013),point(x1,angle-.013),point(x1,angle+.013),point(x0,angle+.013)].map(v=>screen(v,hatch));
    triangle(corners[0],corners[1],corners[2]);
    triangle(corners[0],corners[2],corners[3]);
  }
  for(let i=0;i<3;i++) vent(-50,-44,1.53+i*.065);

  // A lower-profile smoked oval flight deck window, mounted flush to the
  // fuselage. The thin metal bezel replaces the oversized toy porthole.
  const theta=1.87, axis:V3=[0,Math.cos(theta),Math.sin(theta)];
  const origin:V3=[35,axis[1]*30,axis[2]*30];
  const windowBasis:[V3,V3,V3]=[axis,[1,0,0],[0,Math.sin(theta),-Math.cos(theta)]];
  const oval:[number,number]=[1.53,.78];
  turn([[-3.8,10.8],[-2,11.9],[-.15,12],[.65,11.45],[1.05,10.8]],()=>alloy,origin,windowBasis,oval);
  turn([[.7,11],[1.15,10.75],[1.55,10.15]],()=>graphite,origin,windowBasis,oval);
  turn([[.9,10.15],[1.53,9.8],[2.35,8.4],[2.8,5.5],[3.05,2.5],[3.15,.01]],()=>glass,origin,windowBasis,oval);

  g.putImageData(image,0,0);

  // A restrained softbox reflection on the curved glass (not a flat white
  // cartoon shine). It also makes the dark window legible at phone sizes.
  const highlightCenter = project([origin[0] + axis[0]*2.8, origin[1]+axis[1]*2.8, origin[2]+axis[2]*2.8]);
  const ux=project(windowBasis[1]), uy=project(windowBasis[2]);
  g.save();
  g.setTransform(dpr*ux[0],dpr*ux[1],dpr*uy[0],dpr*uy[1],(128+highlightCenter[0])*dpr,(71+highlightCenter[1])*dpr);
  const reflection=g.createLinearGradient(-13,-6,6,5);
  reflection.addColorStop(0,"rgba(221,245,250,.48)");
  reflection.addColorStop(.65,"rgba(175,224,234,.12)");
  reflection.addColorStop(1,"rgba(175,224,234,0)");
  g.beginPath();
  g.moveTo(-11,-1);
  g.quadraticCurveTo(-9,-5.55,3,-5);
  g.strokeStyle=reflection;
  g.lineWidth=1.5;
  g.lineCap="round";
  g.filter="blur(1.2px)";
  g.stroke();
  g.restore();
  spriteCache.set(index,sprite);
  return sprite;
}

/** One 3D rocket sprite and a live neon exhaust; the cached model rolls
 * subtly around its long axis while the whole craft follows the flight path. */
function drawRocket(ctx: CanvasRenderingContext2D, pose: Pose, time: number, thrust: boolean | number) {
  ctx.save();
  ctx.translate(pose.x, pose.y);
  ctx.rotate(pose.angle);
  ctx.scale(pose.scale, pose.scale);
  ctx.globalAlpha = pose.alpha;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Layered, translucent combustion. Keep the original maximum reach
  // and nozzle position so the existing flight path stays untouched.
  const power = typeof thrust === "number" ? clamp(thrust, 0, 1) : Number(thrust);
  const flicker = Math.sin(time * 19) * .55 + Math.sin(time * 31.7) * .30 + Math.sin(time * 47.3) * .15;
  const length = mix(40, 63, power) + flicker * mix(3, 7, power);
  const tip = -105 - length;
  ctx.save();
  function plume(reach: number, width: number, stops: Array<[number, string]>) {
    const end = mix(-97, tip, reach);
    const gradient = ctx.createLinearGradient(-97, 0, end, 0);
    stops.forEach(([at, color]) => gradient.addColorStop(at, color));
    const sway = flicker * width * .12;
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(-96, -width);
    ctx.bezierCurveTo(-112, -width * 1.05, end + 12, -width * .42 + sway, end, sway);
    ctx.bezierCurveTo(end + 12, width * .42 + sway, -112, width * 1.05, -96, width);
    ctx.closePath();
    ctx.fill();
  }
  ctx.shadowColor = "rgba(57,196,99,.45)";
  ctx.shadowBlur = mix(5, 11, power);
  plume(1, 12, [[0,"rgba(105,230,172,.40)"],[.35,"rgba(65,185,140,.24)"],[.72,"rgba(57,196,99,.08)"],[1,"rgba(57,196,99,0)"]]);
  ctx.shadowBlur = 0;
  plume(.88, 8, [[0,"rgba(205,245,255,.90)"],[.28,"rgba(139,215,255,.72)"],[.64,"rgba(90,178,213,.26)"],[1,"rgba(90,178,213,0)"]]);
  plume(.58, 4.5, [[0,"#ffffff"],[.24,"rgba(245,252,255,.98)"],[.62,"rgba(190,232,255,.62)"],[1,"rgba(190,232,255,0)"]]);
  // Restrained expansion cells within the plume, not sparks or smoke.
  for (let i = 0; i < 3; i++) {
    const x = -109 - i * length * .20;
    const r = 3.2 - i * .65;
    const cell = ctx.createRadialGradient(x, 0, 0, x, 0, r * 2);
    cell.addColorStop(0, `rgba(230,250,255,${(.22-i*.05)*(1+flicker*.15)})`);
    cell.addColorStop(1, "rgba(150,220,255,0)");
    ctx.fillStyle = cell;
    ctx.fillRect(x-r*2,-r*2,r*4,r*4);
  }
  ctx.restore();

  // The 3D view variants are prepared during idle time. No new mesh
  // rasterization occurs in the flight loop after the neutral view exists.
  const roll = Math.sin(time * .75) * 4;
  const neutral = rocketSprite(0);
  const available = [...spriteCache.keys()].sort((a,b)=>a-b);
  const lo = available.filter(i=>i<=roll).at(-1) ?? available[0];
  const hi = available.find(i=>i>=roll) ?? available.at(-1)!;
  const lower = spriteCache.get(lo) ?? neutral;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(lower, -128, -71, 254, 142);
  if (hi !== lo && spriteCache.has(hi)) {
    const blend = clamp((roll-lo)/(hi-lo),0,1);
    ctx.globalAlpha = pose.alpha * blend;
    ctx.drawImage(spriteCache.get(hi)!, -128, -71, 254, 142);
  }
  ctx.restore();
}


/**
 * Interactive launch artwork. The original component name is retained so
 * Hero.tsx requires no changes. Canvas stays responsive to its parent.
 */
export function HeroBuildGraphic({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const bridgeRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const button = buttonRef.current;
    const ctx = canvas?.getContext("2d");
    const bridgeCanvas = bridgeRef.current;
    const bridgeCtx = bridgeCanvas?.getContext("2d");
    if (!canvas || !button || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: START.x, y: START.y, active: false };
    const rocket: Pose = { ...START, angle: REST_ANGLE, scale: 1, alpha: 1 };
    const trail: Point[] = [];
    let launchFrom: Pose = { ...rocket };
    let launchTime = -1;
    let launchEnd = { x: 349, y: 22 };
    let launchCount = 0;
    let pressed: number | null = null;
    let origin = { x: 0, y: 0 };
    let dragged = false;
    let suppressClick = false;
    let elapsed = 0;
    let last = 0;
    let raf = 0;
    let visible = true;
    let scale = 1;
    let offsetX = 0;
    let offsetY = 0;
    let bridge: Bridge | null = null;
    let bridgeDirty = true;
    let restSize = 1;
    let introDone = reduced.matches;
    let settledAt = reduced.matches ? -Infinity : Infinity;
    const compactValley = { x: (28 + START.x) / 2, y: 205 };
    const compactPath = makePath([
      [{ x: 28, y: 170 }, { x: 56, y: 185 }, { x: compactValley.x - 26, y: 205 }, compactValley],
      [compactValley, { x: compactValley.x + 26, y: 205 }, { x: 175, y: 129.35 }, START],
    ]);
    let dotMetrics: DotMetrics | null = null;

    function introFraction() {
      return introDone || reduced.matches ? 1 : clamp((elapsed - INTRO_DELAY) / INTRO_DURATION, 0, 1);
    }

    function finishIntro() {
      if (!introDone) {
        introDone = true;
        settledAt = elapsed;
        bridgeDirty = true;
      }
    }

    // Each point is placed by travelled distance, so the dot rhythm is
    // uniform even through the bottom of the curve. Cache these positions
    // until the measured punctuation anchor or viewport actually changes.
    const dotsCache = new WeakMap<FlightPath, { scale: number; dots: Point[]; spacing: number }>();
    function paintTrail(c: CanvasRenderingContext2D, path: FlightPath, time: number, cssScale = 1, progress = 1) {
      if (path.length < 1) return;
      let cached = dotsCache.get(path);
      if (!cached || cached.scale !== cssScale) {
        const segments = Math.max(1, Math.round(path.length * cssScale / 8.5));
        const spacing = path.length / segments;
        const dots = Array.from({ length: segments + 1 }, (_, i) => samplePath(path, i / segments));
        cached = { scale: cssScale, dots, spacing };
        dotsCache.set(path, cached);
      }
      const { dots, spacing } = cached;
      const radius = 1.35 / cssScale;
      // The rocket writes its trajectory as it travels, instead of
      // revealing an unrelated full-length guide before the launch.
      const travelled = path.length * smoothstep(clamp(progress, 0, 1));
      const tip = Math.min(dots.length - 1, Math.floor(travelled / spacing + 1e-8));
      // A moving wake: reveal at the nose of the trail and erase from
      // the origin as the rocket advances. No permanent dotted guide.
      if (reduced.matches || progress <= 0) return;
      const tail = Math.min(path.length * .36, 142 / cssScale);
      const settledAge = Math.max(0, time - settledAt);
      const head = progress < 1 ? travelled : path.length + tail * clamp(settledAge / .55, 0, 1);
      const first = Math.max(0, Math.ceil((head - tail) / spacing));
      if (first > tip) return;
      c.save();
      c.shadowColor = "#39c463";
      c.shadowBlur = 6;
      for (let i = first; i <= tip; i++) {
        const age = clamp((head - i * spacing) / tail, 0, 1);
        const opacity = .78 * (1 - smoothstep(clamp((age - .55) / .45, 0, 1)));
        if (opacity < .01) continue;
        const point = dots[i];
        c.beginPath();
        c.arc(point.x, point.y, radius, 0, Math.PI * 2);
        c.fillStyle = `rgba(57,196,99,${opacity})`;
        c.fill();
      }
      c.restore();
    }

    function paintBridge(progress: number) {
      if (!bridgeCtx || !bridgeCanvas || !bridge) return;
      if (progress >= 1 && reduced.matches && !bridgeDirty) return;
      bridgeCtx.setTransform(1, 0, 0, 1, 0, 0);
      bridgeCtx.clearRect(0, 0, bridgeCanvas.width, bridgeCanvas.height);
      bridgeCtx.setTransform(bridge.dpr, 0, 0, bridge.dpr, 0, 0);
      const { path } = bridge;
      paintTrail(bridgeCtx, path, elapsed, 1, progress);
      if (progress > 0 && progress < 1) {
        drawRocket(bridgeCtx, flightPose(path, progress, bridge.scale, restSize), elapsed, Math.sin(Math.PI * progress));
      }
      bridgeDirty = progress < 1;
      const visibility = progress >= 1 && (reduced.matches || elapsed - settledAt > .65) ? "hidden" : "visible";
      if (bridgeCanvas.style.visibility !== visibility) bridgeCanvas.style.visibility = visibility;
    }

    function paint() {
      if (!ctx) return;
      const progress = introFraction();
      if (progress >= 1) finishIntro();
      paintBridge(progress);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas!.width, canvas!.height);
      ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);

      // Keep the aura inside the canvas, with no clipped rectangular edge.
      // During takeoff the exhaust supplies all illumination.
      if (progress >= 1 && launchTime < 0) {
        const radius = Math.max(0, Math.min(126, rocket.x, W - rocket.x, rocket.y, H - rocket.y));
        if (radius > 2) {
          const glow = ctx.createRadialGradient(rocket.x, rocket.y, 2, rocket.x, rocket.y, radius);
          glow.addColorStop(0, "rgba(57,196,99,.15)");
          glow.addColorStop(1, "rgba(57,196,99,0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(rocket.x, rocket.y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // The entire incoming line is rendered on the shared hero canvas.
      // Only a compact, contained fallback draws its path locally.
      if (!bridge) {
        paintTrail(ctx, compactPath, elapsed, Math.max(.25, scale / Math.min(window.devicePixelRatio || 1, 2)), progress);
      }

      // The actual motion trail only appears when the rocket takes off.
      if (trail.length > 1) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.shadowColor = GREEN;
        ctx.shadowBlur = 8;
        for (let i = 1; i < trail.length; i++) {
          const strength = i / trail.length;
          ctx.beginPath();
          ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
          ctx.lineTo(trail[i].x, trail[i].y);
          ctx.lineWidth = 1 + strength * 2;
          ctx.strokeStyle = `rgba(57,196,99,${strength * .8})`;
          ctx.stroke();
        }
        ctx.restore();
      }

      if (progress >= 1) {
        drawRocket(ctx, rocket, reduced.matches ? 0 : elapsed, launchTime >= 0 && launchTime < .85);
      } else if (!bridge && progress > 0) {
        drawRocket(ctx, flightPose(compactPath, progress, 1, restSize), elapsed, Math.sin(Math.PI * progress));
      }
    }

    function draw(dt: number, instant = false) {
      elapsed += dt;
      if (reduced.matches) {
        rocket.x = START.x;
        rocket.y = START.y - (launchCount % 2) * 9;
        rocket.angle = REST_ANGLE - (launchCount % 2) * .12;
        rocket.scale = restSize;
        rocket.alpha = 1;
        trail.length = 0;
        paint();
        return;
      }

      if (introFraction() < 1) {
        // Keep the resting pose ready so the arrival is seamless.
        Object.assign(rocket, START, { angle: REST_ANGLE, scale: restSize, alpha: 1 });
        paint();
        return;
      }

      if (launchTime >= 0) {
        launchTime += dt;
        const t = launchTime;
        if (t < .85) {
          // Accelerate away in the aimed direction, shrinking towards the horizon.
          const progress = (t / .85) ** 1.65;
          rocket.x = mix(launchFrom.x, launchEnd.x, progress);
          rocket.y = mix(launchFrom.y, launchEnd.y, progress);
          rocket.angle = mix(launchFrom.angle, launchFrom.angle - .05, easeOut(progress));
          rocket.scale = mix(launchFrom.scale, .16, progress);
          rocket.alpha = 1 - Math.max(0, (progress - .7) / .3);
          trail.push({ x: rocket.x, y: rocket.y });
          if (trail.length > 18) trail.shift();
        } else if (t < 1.7) {
          // Return smoothly from the beginning of the route; no hard reset.
          const progress = easeOut(clamp((t - .85) / .85, 0, 1));
          const curve = easeInOut(progress);
          rocket.x = mix(desktop.matches ? 90 : START.x - 25, START.x, progress);
          rocket.y = mix(desktop.matches ? 178 : START.y + 22, START.y, curve);
          rocket.angle = mix(-.3, REST_ANGLE, progress);
          rocket.scale = mix(.24, restSize, progress);
          rocket.alpha = clamp(progress * 2.2, 0, 1);
          trail.shift();
        } else {
          launchTime = -1;
          trail.length = 0;
        }
      } else {
        const smooth = instant ? 1 : 1 - Math.exp(-dt * 8);
        const dx = pointer.x - START.x;
        const dy = pointer.y - START.y;
        const held = pressed !== null;
        const compact = !desktop.matches;
        const floating = Math.sin(elapsed * 1.5) * (compact ? 2.5 : 5);
        const x = compact ? START.x + (pointer.active ? clamp(dx * .04, -3, 3) : 0)
          : held ? clamp(pointer.x, 175, 235) : START.x + (pointer.active ? dx * .12 : 0);
        const y = compact ? START.y + floating + (pointer.active ? clamp(dy * .04, -3, 3) : 0)
          : held ? clamp(pointer.y, 92, 131) : START.y + floating + (pointer.active ? dy * .12 : 0);
        const angle = held && dragged
          ? clamp(Math.atan2(-Math.max(16, 48 - dy * .4), Math.max(24, 75 + dx * .6)), compact ? -.7 : -1.05, compact ? -.46 : -.32)
          : REST_ANGLE + (pointer.active ? clamp(dx * .0015, compact ? -.035 : -.15, compact ? .035 : .15) : Math.sin(elapsed * .9) * .035);
        rocket.angle = mix(rocket.angle, angle, smooth);
        rocket.scale = mix(rocket.scale, held ? restSize * .94 : restSize, smooth);
        const bounded = keepInFrame(mix(rocket.x, x, smooth), mix(rocket.y, y, smooth), rocket.angle, rocket.scale);
        rocket.x = bounded.x;
        rocket.y = bounded.y;
        rocket.alpha = mix(rocket.alpha, 1, smooth);
      }
      paint();
    }

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.max(1, Math.round(rect.width * dpr));
      const pixelHeight = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      scale = Math.min(canvas.width / W, canvas.height / H);
      offsetX = (canvas.width - W * scale) / 2;
      offsetY = (canvas.height - H * scale) / 2;
      paint();
    }

    function frame(now: number) {
      if (now - last >= (introFraction() < 1 || pointer.active || launchTime >= 0 ? 15 : 30)) {
        const dt = Math.min((now - last) / 1000, .05);
        last = now;
        syncOrigin();
        draw(dt);
      }
      raf = requestAnimationFrame(frame);
    }

    function sync() {
      cancelAnimationFrame(raf);
      if (reduced.matches) {
        launchTime = -1;
        draw(0, true);
      } else if (visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    function launch() {
      finishIntro();
      launchCount++;
      button?.setAttribute("data-launch-count", String(launchCount));
      if (reduced.matches) {
        draw(0, true);
        return;
      }
      launchFrom = { ...rocket, scale: Math.max(.75, rocket.scale) };
      const angle = clamp(launchFrom.angle, -1.05, -.32);
      const dx = Math.cos(angle), dy = Math.sin(angle);
      const distance = Math.max(0, Math.min((W - 19 - launchFrom.x) / dx, (19 - launchFrom.y) / dy));
      launchEnd = { x: launchFrom.x + dx * distance, y: launchFrom.y + dy * distance };
      launchTime = 0;
      trail.length = 0;
    }

    function updatePointer(e: PointerEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (e.clientX - rect.left) * canvas.width / rect.width;
      const y = (e.clientY - rect.top) * canvas.height / rect.height;
      pointer.x = clamp((x - offsetX) / scale, 0, W);
      pointer.y = clamp((y - offsetY) / scale, 0, H);
      pointer.active = true;
      if (pressed === e.pointerId && Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 7) dragged = true;
    }

    function onMove(e: PointerEvent) {
      if (e.pointerType === "mouse" || pressed === e.pointerId) updatePointer(e);
    }

    function onDown(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      finishIntro();
      pressed = e.pointerId;
      origin = { x: e.clientX, y: e.clientY };
      dragged = false;
      suppressClick = false;
      launchTime = -1;
      trail.length = 0;
      button?.setPointerCapture(e.pointerId);
      updatePointer(e);
    }

    function onUp(e: PointerEvent) {
      if (pressed !== e.pointerId) return;
      const shouldLaunch = dragged;
      pressed = null;
      pointer.active = false;
      suppressClick = shouldLaunch;
      if (button?.hasPointerCapture(e.pointerId)) button.releasePointerCapture(e.pointerId);
      if (shouldLaunch) launch();
    }

    function onCancel() {
      if (pressed === null) return;
      pressed = null;
      pointer.active = false;
      suppressClick = true;
    }

    function onLeave() {
      if (pressed === null) pointer.active = false;
    }

    function onClick(e: MouseEvent) {
      if (e.detail !== 0 && suppressClick) {
        suppressClick = false;
        return;
      }
      suppressClick = false;
      launch();
    }

    const desktop = window.matchMedia("(min-width: 1024px)");
    const area = button.closest<HTMLElement>("[data-hero-graphic-area]");
    const line = area?.querySelector<HTMLElement>("[data-line='b']");
    const cook = area?.querySelector<HTMLElement>("[data-script]");
    const ticket = area?.querySelector<HTMLElement>("a[href='/tickets']");
    const originalTicketPosition = ticket?.style?.position ?? "";
    const originalTicketZ = ticket?.style?.zIndex ?? "";
    if (ticket?.style) { ticket.style.position = "relative"; ticket.style.zIndex = "2"; }

    const desktopStyles = ["top", "left", "right", "bottom", "width", "height", "max-width", "max-height", "transform", "transform-origin"] as const;

    function clearDesktopStyles() {
      desktopStyles.forEach(prop => button?.style.removeProperty(prop));
    }

    const baselineStart = cook?.querySelector<HTMLElement>("[data-cook-baseline-start]");
    const baselineEnd = cook?.querySelector<HTMLElement>("[data-cook-baseline-end]");

    function measureDot() {
      if (!cook || !ctx) return;
      const style = getComputedStyle(cook);
      ctx.save();
      ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      const dot = ctx.measureText(".");
      const full = ctx.measureText("cook.");
      const advance = full.width;
      ctx.restore();
      if (advance > 0) {
        dotMetrics = {
          advance,
          dx: (dot.actualBoundingBoxRight - dot.actualBoundingBoxLeft) / 2 - dot.width,
          dy: (dot.actualBoundingBoxDescent - dot.actualBoundingBoxAscent) / 2,
          ascent: full.fontBoundingBoxAscent,
          descent: full.fontBoundingBoxDescent,
        };
      }
    }

    /** Find the period's actual ink centre, including the script rotation. */
    function periodPoint(): Point | null {
      if (!area || !cook || !dotMetrics) return null;
      const bounds = area.getBoundingClientRect();
      if (baselineStart && baselineEnd) {
        const a = baselineStart.getBoundingClientRect();
        const b = baselineEnd.getBoundingClientRect();
        const dx = b.left - a.left, dy = b.top - a.top;
        const length = Math.hypot(dx, dy);
        if (length > 0) {
          const ux = dx / length, uy = dy / length;
          const fontScale = length / dotMetrics.advance;
          return {
            x: b.left - bounds.left + fontScale * (ux * dotMetrics.dx - uy * dotMetrics.dy),
            y: b.top - bounds.top + fontScale * (uy * dotMetrics.dx + ux * dotMetrics.dy),
          };
        }
      }

      // Compatibility with an earlier Hero.tsx that contains the same "cook."
      // text but not the invisible baseline markers. Reconstruct its transformed
      // baseline from the actual font metrics and element geometry.
      const rect = cook.getBoundingClientRect();
      const width = cook.offsetWidth, height = cook.offsetHeight;
      if (width <= 0 || height <= 0 || typeof DOMMatrixReadOnly === "undefined") return null;
      const style = getComputedStyle(cook);
      const m = style.transform === "none" ? new DOMMatrixReadOnly() : new DOMMatrixReadOnly(style.transform);
      const corners = [
        { x: 0, y: 0 }, { x: m.a * width, y: m.b * width },
        { x: m.c * height, y: m.d * height },
        { x: m.a * width + m.c * height, y: m.b * width + m.d * height },
      ];
      const left = rect.left - Math.min(...corners.map(p => p.x));
      const top = rect.top - Math.min(...corners.map(p => p.y));
      const ascent = dotMetrics.ascent, descent = dotMetrics.descent;
      const px = width + dotMetrics.dx;
      const py = (height - ascent - descent) / 2 + ascent + dotMetrics.dy;
      return {
        x: left + m.a * px + m.c * py - bounds.left,
        y: top + m.b * px + m.d * py - bounds.top,
      };
    }

    function syncOrigin() {
      if (!bridge) return;
      const point = periodPoint();
      if (!point) return;
      const first = bridge.path.curves[0];
      const dx = point.x - first[0].x, dy = point.y - first[0].y;
      if (Math.hypot(dx, dy) < .6) return;
      first[0] = point;
      first[1] = { x: first[1].x + dx, y: first[1].y + dy };
      bridge.path = makePath(bridge.path.curves);
      bridgeDirty = true;
    }

    function resetBridge() {
      bridge = null;
      if (bridgeCanvas && bridgeCtx) {
        bridgeCtx.setTransform(1, 0, 0, 1, 0, 0);
        bridgeCtx.clearRect(0, 0, bridgeCanvas.width, bridgeCanvas.height);
        bridgeCanvas.style.display = "none";
      }
    }

    /** One broad, rounded scoop: descend from the period, pass through a
     * single valley, then rise continuously to the resting rocket. */
    function fitWave(bounds: DOMRect, bubbles: DOMRect[], end: Point, artworkScale: number) {
      if (!bridgeCanvas || !bridgeCtx || !area || artworkScale <= 0) return false;
      measureDot();
      const measuredOrigin = periodPoint();
      if (!measuredOrigin) return false;
      const origin: Point = measuredOrigin;
      const localX = (n: number) => n - bounds.left;
      const localY = (n: number) => n - bounds.top;
      if (!desktop.matches && end.x > origin.x + 8) {
        const ticketBounds = ticket?.getBoundingClientRect();
        const obstacles = [...bubbles, ...(ticketBounds ? [ticketBounds] : [])]
          .map(r => ({ left: localX(r.left), right: localX(r.right),
            top: localY(r.top), bottom: localY(r.bottom) }));
        return installBridge(bounds, compactScoop(origin, end, bounds.height, obstacles), artworkScale);
      }
      const exhaustDistance = 152 * restSize * artworkScale;
      const exhaust = {
        x: end.x - Math.cos(REST_ANGLE) * exhaustDistance,
        y: end.y - Math.sin(REST_ANGLE) * exhaustDistance,
      };
      // Keep the visible wave out from behind the large rocket.
      const ticketBounds = !desktop.matches ? ticket?.getBoundingClientRect() : undefined;
      const ticketRight = ticketBounds ? localX(ticketBounds.right) + 12 : -Infinity;
      const useExhaust = exhaust.x - origin.x >= (desktop.matches ? 125 : 65) && exhaust.x > ticketRight + 45;
      const waveEnd = useExhaust ? exhaust : end;
      const span = waveEnd.x - origin.x;
      if (span < 24) return false;

      // A broad U, with its lowest point centred between the period and
      // exhaust. Unequal endpoint heights are intentional; the two handles
      // around the valley have the same length, so there is no kink there.
      const depth = Math.max(8, span * .15);
      const lowerEdge = bounds.height - (desktop.matches ? 22 : 8);
      const relevant = bubbles.filter(r =>
        localX(r.right) > origin.x + 5 &&
        localX(r.left ?? r.right - r.width) < waveEnd.x &&
        localY(r.bottom) > Math.min(origin.y, waveEnd.y) - 12 &&
        localY(r.top ?? r.bottom - r.height) < origin.y + depth + 35,
      );
      const clearance = Math.max(-Infinity, ...relevant.map(r => localY(r.bottom) + (desktop.matches ? 35 : 12)));
      const valleyY = Math.min(lowerEdge, Math.max(
        origin.y + depth,
        clearance,
        waveEnd.y + Math.max(12, span * .10),
      ));
      if (valleyY <= origin.y + 3 || valleyY <= waveEnd.y + 3) return false;
      const minX = origin.x + 8;
      const maxX = waveEnd.x - Math.max(8, span * .06);
      if (maxX <= minX) return false;
      const idealX = clamp(origin.x + span * .5, minX, maxX);
      const riseDepth = valleyY - waveEnd.y;
      const descentDepth = valleyY - origin.y;
      const finalSlope = Math.tan(-REST_ANGLE);

      function buildCurve(valleyX: number, delay: number): Curve[] {
        const valley = { x: valleyX, y: valleyY };
        const leftRun = valley.x - origin.x;
        const rightRun = waveEnd.x - valley.x;
        const sharedHandle = Math.min(leftRun,rightRun) * .33;
        // Preserve the angle at the engine, with ample room for a gentle
        // transition from the horizontal tangent at the lowest point.
        const exitRun = Math.min(rightRun * .25, riseDepth * .78 / finalSlope);
        const exitY = waveEnd.y + exitRun * finalSlope;
        const balancedEntry = Math.max(origin.y + descentDepth*.3, Math.min(valleyY - descentDepth*.07, exitY));
        // Compact layouts can postpone the downward turn just enough to
        // move beyond the ticket button, while phones with room use the
        // same balanced shape as desktop.
        const curves: Curve[] = [
          [origin,
            { x: origin.x + leftRun * mix(.32,.92,delay), y: mix(balancedEntry,origin.y+descentDepth*.025,delay) },
            { x: valley.x - mix(sharedHandle,leftRun*.03,delay), y: valley.y },
            valley],
          [valley,
            { x: valley.x + sharedHandle, y: valley.y },
            { x: waveEnd.x - exitRun, y: exitY },
            waveEnd],
        ];
        if (useExhaust) {
          const dx = end.x - exhaust.x, dy = end.y - exhaust.y;
          curves.push([exhaust,
            { x: exhaust.x + dx / 3, y: exhaust.y + dy / 3 },
            { x: exhaust.x + dx * 2 / 3, y: exhaust.y + dy * 2 / 3 },
            end]);
        }
        return curves;
      }

      function intersectsTicket(candidate: Curve[]) {
        if (!ticketBounds) return false;
        const left = localX(ticketBounds.left), right = localX(ticketBounds.right);
        const top = localY(ticketBounds.top), bottom = localY(ticketBounds.bottom);
        return candidate.some(curve => Array.from({ length: 101 }, (_, i) => cubic(curve, i / 100)).some(p =>
          p.x >= left - 5 && p.x <= right + 5 && p.y >= top - 5 && p.y <= bottom + 5
        ));
      }

      // Prefer the central valley. If a compact row needs extra clearance,
      // find the least-offset alternative rather than using a fixed,
      // exaggerated bend for every phone.
      let curves = buildCurve(idealX,0);
      if (intersectsTicket(curves)) {
        let safe: Curve[] | undefined;
        let bestCost = Infinity;
        const rightRoom = maxX - idealX;
        const attempts = Math.max(1,Math.ceil(rightRoom / 5));
        for (let j=0;j<=attempts;j++) {
          const x = idealX + rightRoom * j / attempts;
          for (const delay of [0,.25,.5,.7,.85,1]) {
            const candidate = buildCurve(x,delay);
            if (intersectsTicket(candidate)) continue;
            const cost = (x - idealX) / span + delay * .19;
            if (cost < bestCost) { safe=candidate; bestCost=cost; }
            break;
          }
        }
        if (!safe) return false;
        curves = safe;
      }

      return installBridge(bounds, curves, artworkScale);
    }

    function installBridge(bounds: DOMRect, curves: Curve[], artworkScale: number) {
      if (!bridgeCanvas || !bridgeCtx) return false;
      // Make the overlay measurable before reading its offset parent (a
      // display:none element has no offset parent on the first render).
      bridgeCanvas.style.display = "block";
      // Position the overlay against the whole hero even when the mobile
      // CTA row is its positioned parent.
      const parent = bridgeCanvas.offsetParent?.getBoundingClientRect() ?? bounds;
      Object.assign(bridgeCanvas.style, {
        display: "block", left: `${bounds.left - parent.left}px`, top: `${bounds.top - parent.top}px`,
        width: `${bounds.width}px`, height: `${bounds.height}px`,
      });
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.max(1, Math.round(bounds.width * dpr));
      const pixelHeight = Math.max(1, Math.round(bounds.height * dpr));
      if (bridgeCanvas.width !== pixelWidth) bridgeCanvas.width = pixelWidth;
      if (bridgeCanvas.height !== pixelHeight) bridgeCanvas.height = pixelHeight;
      bridge = { path: makePath(curves), scale: artworkScale, dpr };
      bridgeDirty = true;
      return true;
    }

    function fitDesktop() {
      if (!button || !area) return;
      // Reset the previous breakpoint before measuring or applying new dimensions.
      clearDesktopStyles();
      const bounds = area.getBoundingClientRect();
      const headline = line?.getBoundingClientRect();
      const cookBounds = cook?.getBoundingClientRect();
      const ticketBounds = ticket?.getBoundingClientRect();
      const bubbles = Array.from(area.querySelectorAll<HTMLElement>("[data-bubble]"))
        .map(el => el.getBoundingClientRect())
        .filter(rect => rect.width > 0 && rect.height > 0);

      if (!desktop.matches) {
        restSize = 1;
        const rail = area.nextElementSibling?.getBoundingClientRect();
        const fitted = fitCompactRocket(bounds, headline ?? bounds, cookBounds ?? bounds,
          ticketBounds, bubbles, rail?.top ?? bounds.bottom + 30);
        const artworkScale = fitted.artworkScale;
        const width = W * artworkScale;
        const height = H * artworkScale;
        const x = fitted.center.x - START.x * artworkScale;
        const y = fitted.center.y - START.y * artworkScale;
        // Absolute CSS dimensions measured from the same hero coordinate
        // system on every resize. No accumulated translate/scale transforms.
        Object.assign(button.style, {
          left: `${x - bounds.left}px`, top: `${y - bounds.top}px`,
          right: "auto", bottom: "auto", width: `${width}px`,
          height: `${height}px`, maxWidth: "none", maxHeight: "none",
        });
        if (introDone && launchTime < 0 && pressed === null) {
          Object.assign(rocket, START, { angle: REST_ANGLE, scale: restSize });
        }
        const end = { x: fitted.center.x - bounds.left, y: fitted.center.y - bounds.top };
        const overlayHeight = Math.max(bounds.height, Math.min(
          (rail?.top ?? bounds.bottom + 30) - bounds.top - 8,
          y + height - bounds.top + 12,
        ));
        const overlay = { left: bounds.left, top: bounds.top, right: bounds.right,
          width: bounds.width, height: overlayHeight, bottom: bounds.top + overlayHeight } as DOMRect;
        if (!fitWave(overlay, bubbles, end, artworkScale)) resetBridge();
        resize();
        return;
      }

      // First try the space BESIDE the headline, not the space below it.
      // The extra clearance accounts for the existing bubble float and cursor parallax.
      const textRight = Math.max(
        headline?.right ?? bounds.left,
        cookBounds?.right ?? bounds.left,
        ticketBounds?.right ?? bounds.left,
        ...bubbles.map(rect => rect.right),
      );
      const sideLeft = textRight + 24;
      const sideWidth = Math.max(0, bounds.right - sideLeft);
      const ratio = W / H;

      let x: number;
      let y: number;
      let width: number;
      let height: number;

      if (sideWidth >= 260 && headline) {
        // A large, independent artwork, vertically aligned with the headline.
        width = Math.min(850, sideWidth, Math.max(0, bounds.height - 24) * ratio);
        height = width / ratio;
        // Balance the large rocket against the headline, rather than
        // placing it near the navigation. Preserve the lower facts rail.
        const centreY = headline.top + headline.height * .62;
        x = bounds.right - width;
        y = clamp(centreY - height / 2, bounds.top + 12, bounds.bottom - height - 12);
      } else {
        // For narrower laptop layouts, use the clear space next to "cook."
        const safeTop = (headline?.bottom ?? bounds.top) + 64;
        const safeLeft = Math.max(cookBounds?.right ?? bounds.left, ticketBounds?.right ?? bounds.left) + 28;
        const availableWidth = Math.max(0, bounds.right - safeLeft);
        const availableHeight = Math.max(0, bounds.bottom - safeTop);
        width = Math.min(460, availableWidth, availableHeight * ratio);
        height = width / ratio;
        x = Math.max(safeLeft, bounds.right - width);
        y = safeTop + (availableHeight - height) / 2;
      }

      // Fill more of the available space on wide desktop layouts, without
      // enlarging the compact phone/tablet version or clipping the silhouette.
      restSize = sideWidth >= 420 && width >= 420 ? mix(1, 1.14, clamp((width - 420) / 280, 0, 1)) : 1;
      if (introDone && launchTime < 0 && pressed === null) {
        rocket.scale = restSize;
        const bounded = keepInFrame(rocket.x, rocket.y, rocket.angle, rocket.scale);
        rocket.x = bounded.x;
        rocket.y = bounded.y;
      }

      // Only the artwork is positioned; the headline, bubbles and CTA retain
      // their original layout, including their existing motion transforms.
      button.style.left = `${x - bounds.left}px`;
      button.style.top = `${y - bounds.top}px`;
      button.style.right = "auto";
      button.style.bottom = "auto";
      button.style.width = `${width}px`;
      button.style.height = `${height}px`;
      button.style.maxWidth = "none";
      button.style.maxHeight = "none";

      const end = { x: x - bounds.left + START.x * width / W, y: y - bounds.top + START.y * width / W };
      if (!fitWave(bounds, bubbles, end, width / W)) resetBridge();
      resize();
    }

    const layoutObserver = new ResizeObserver(fitDesktop);
    if (area) layoutObserver.observe(area);
    if (line) layoutObserver.observe(line);
    if (cook) layoutObserver.observe(cook);
    const settleTimer = window.setTimeout(fitDesktop, 1450);
    desktop.addEventListener("change", fitDesktop);
    window.addEventListener("resize", fitDesktop, { passive: true });
    // Web fonts can change the headline dimensions after initial hydration.
    let disposed = false;
    document.fonts.ready.then(() => { if (!disposed) fitDesktop(); });
    fitDesktop();

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const ro = new ResizeObserver(resize);
    observer.observe(button);
    ro.observe(canvas);

    button.addEventListener("pointerdown", onDown);
    button.addEventListener("pointermove", onMove);
    button.addEventListener("pointerup", onUp);
    button.addEventListener("pointercancel", onCancel);
    button.addEventListener("lostpointercapture", onCancel);
    button.addEventListener("pointerleave", onLeave);
    button.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    resize();
    sync();

    // Warm one cached view per idle callback. On slower devices that do
    // not offer an idle window, the neutral view is still fully dimensional.
    let warmId = 0;
    const views = [0, -2, 2, -4, 4];
    const warmNext = () => {
      if (disposed) return;
      if (introFraction() > 0 && introFraction() < 1 || launchTime >= 0 || pressed !== null) {
        if (typeof window.requestIdleCallback === "function") warmId = window.requestIdleCallback(warmNext);
        return;
      }
      const index = views.shift();
      if (index === undefined) return;
      if (index === 0 || !reduced.matches) rocketSprite(index);
      if (views.length && typeof window.requestIdleCallback === "function") {
        warmId = window.requestIdleCallback(warmNext);
      }
    };
    if (typeof window.requestIdleCallback === "function") {
      warmId = window.requestIdleCallback(warmNext);
    }

    return () => {
      if (warmId && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(warmId);
      cancelAnimationFrame(raf);
      observer.disconnect();
      ro.disconnect();
      disposed = true;
      window.clearTimeout(settleTimer);
      layoutObserver.disconnect();
      desktop.removeEventListener("change", fitDesktop);
      window.removeEventListener("resize", fitDesktop);
      clearDesktopStyles();
      if (ticket?.style) { ticket.style.position = originalTicketPosition; ticket.style.zIndex = originalTicketZ; }
      button.removeEventListener("pointerdown", onDown);
      button.removeEventListener("pointermove", onMove);
      button.removeEventListener("pointerup", onUp);
      button.removeEventListener("pointercancel", onCancel);
      button.removeEventListener("lostpointercapture", onCancel);
      button.removeEventListener("pointerleave", onLeave);
      button.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  return (
    <>
      <canvas
        ref={bridgeRef}
        aria-hidden="true"
        className="pointer-events-none absolute hidden"
      />
      <button
      ref={buttonRef}
      type="button"
      aria-label="Launch the rocket. Tap, click or press Enter to launch; drag and release to aim."
      data-launch-count="0"
      data-lenis-prevent
      style={{ background: "none", boxShadow: "none", border: "none", WebkitTapHighlightColor: "transparent" }}
      className={cn(
        "absolute block aspect-[380/220] touch-pan-y select-none cursor-grab rounded-xl border-0 bg-transparent p-0 active:cursor-grabbing lg:touch-none",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green",
        className,
      )}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 block size-full" />
      </button>
    </>
  );
}
