// One keyframe per page section. The scroll store produces a continuous
// `stage` float; the scene interpolates between neighbouring keyframes.
export const KEYS = [
  // 0 — HERO: three-quarter hero shot, sealed, quiet
  { cam: [1.05, 0.3, 6.05], tgt: [0.0, 0.0, 0], obj: [0.95, -0.12, 0], rot: 0.55, tilt: 0.02, open: 0.0, glow: 0.32, field: 0.0, fov: 30 },
  // 1 — ANATOMY: hood lifts, camera rises and orbits
  { cam: [2.3, 1.0, 5.1], tgt: [0.0, 0.2, 0], obj: [0.92, -0.05, 0], rot: 1.15, tilt: -0.03, open: 1.0, glow: 0.66, field: 0.85, fov: 30 },
  // 2 — CORE: dive onto the suspended plasma cell
  { cam: [0.1, 0.52, 3.75], tgt: [0.0, 0.36, 0], obj: [-0.9, -0.3, 0], rot: 2.35, tilt: 0.05, open: 1.0, glow: 1.0, field: 0.5, fov: 32 },
  // 3 — TECHNOLOGY: high angle, half-closed, reading the machined shell
  { cam: [-2.1, 1.45, 4.6], tgt: [0.0, 0.02, 0], obj: [0.9, -0.08, 0], rot: 3.35, tilt: 0.0, open: 0.6, glow: 0.75, field: 0.3, fov: 28 },
  // 4 — SPECS: dead-on elevation, sealed, product-shot silhouette
  { cam: [0.0, 0.06, 6.4], tgt: [0.0, 0.0, 0], obj: [1.15, -0.06, 0], rot: 4.71, tilt: 0.0, open: 0.0, glow: 0.4, field: 0.0, fov: 24 },
  // 5 — IMMERSIVE: recede into the field
  { cam: [0.0, 0.18, 11.5], tgt: [0.0, 0.06, 0], obj: [0.0, 0.3, 0], rot: 5.6, tilt: 0.06, open: 0.16, glow: 0.62, field: 0.85, fov: 30 },
  // 6 — CTA: returns, cracked open, lit
  { cam: [0.4, 0.5, 6.6], tgt: [0.0, 0.16, 0], obj: [0.0, -0.62, 0], rot: 6.6, tilt: 0.02, open: 0.3, glow: 0.85, field: 0.2, fov: 30 },
]

export const smooth = (t) => t * t * (3 - 2 * t)

export function sample(stage, mobile) {
  const i = Math.max(0, Math.min(KEYS.length - 1, Math.floor(stage)))
  const j = Math.min(KEYS.length - 1, i + 1)
  const t = smooth(Math.max(0, Math.min(1, stage - i)))
  const a = KEYS[i]
  const b = KEYS[j]
  const L = (k, n) => a[k][n] + (b[k][n] - a[k][n]) * t
  const S = (k) => a[k] + (b[k] - a[k]) * t

  const out = {
    camX: L('cam', 0), camY: L('cam', 1), camZ: L('cam', 2),
    tgtX: L('tgt', 0), tgtY: L('tgt', 1), tgtZ: L('tgt', 2),
    objX: L('obj', 0), objY: L('obj', 1), objZ: L('obj', 2),
    rot: S('rot'), tilt: S('tilt'), open: S('open'),
    glow: S('glow'), field: S('field'), fov: S('fov'),
  }

  if (mobile) {
    // Portrait: keep the device centred, pull back, widen the lens.
    out.objX *= 0.06
    out.camX *= 0.4
    out.camZ *= 1.5
    out.camY = out.camY * 0.9 + 0.04
    out.fov += 10
    out.objY += 1.05
  }
  return out
}
