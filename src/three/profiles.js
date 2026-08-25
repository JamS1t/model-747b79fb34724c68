import * as THREE from 'three'

/** Arc helper — returns points along a fillet, used to chamfer machined edges. */
function arc(cx, cy, r, a0, a1, seg = 6) {
  const pts = []
  for (let i = 0; i <= seg; i++) {
    const a = a0 + (a1 - a0) * (i / seg)
    pts.push(new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r))
  }
  return pts
}

const P = (x, y) => new THREE.Vector2(x, y)
const D = Math.PI / 180

/**
 * Lower body: plinth -> tapered machined shell -> service groove -> concave cradle
 * where the suspended core sits. Read bottom-centre outward, then up, then in.
 */
export const bodyProfile = [
  P(0.0, 0.0),
  P(0.50, 0.0),
  ...arc(0.50, 0.045, 0.045, -90 * D, 0 * D, 5),   // plinth bottom fillet
  P(0.545, 0.075),
  P(0.545, 0.10),
  P(0.505, 0.145),                                  // undercut shadow gap
  P(0.492, 0.145),
  P(0.492, 0.165),
  P(0.512, 0.20),
  P(0.512, 0.30),
  P(0.498, 0.335),                                  // knurl band shoulder
  P(0.498, 0.47),
  P(0.514, 0.505),
  P(0.514, 0.86),
  P(0.500, 0.90),                                   // upper taper
  P(0.500, 0.965),
  P(0.470, 0.985),                                  // seam groove
  P(0.468, 1.012),
  P(0.492, 1.036),
  P(0.492, 1.086),
  ...arc(0.452, 1.086, 0.04, 0 * D, 82 * D, 6),     // top outer fillet
  P(0.436, 1.124),
  P(0.330, 1.124),
  P(0.300, 1.108),                                  // cradle dish
  P(0.210, 1.062),
  P(0.120, 1.038),
  P(0.0, 1.032),
]

/** Top hood: dome that lifts away to expose the core. Double-walled so it reads solid. */
export const capProfile = [
  P(0.0, 0.500),
  P(0.300, 0.500),
  P(0.336, 0.490),
  ...arc(0.404, 0.404, 0.074, 90 * D, 20 * D, 6),   // top chamfer
  P(0.478, 0.372),
  P(0.478, 0.062),
  P(0.462, 0.030),
  P(0.462, 0.0),
  P(0.420, 0.0),                                    // rim underside
  P(0.420, 0.042),
  P(0.434, 0.072),
  P(0.434, 0.380),
  P(0.408, 0.420),
  P(0.300, 0.470),
  P(0.0, 0.470),
]

/** Thin machined collar that stays with the body and frames the levitation gap. */
export const collarProfile = [
  P(0.0, 0.0),
  P(0.462, 0.0),
  P(0.482, 0.022),
  P(0.482, 0.052),
  P(0.456, 0.076),
  P(0.300, 0.076),
  P(0.296, 0.052),
  P(0.0, 0.050),
]

export function lathe(points, segments = 128) {
  const g = new THREE.LatheGeometry(points, segments)
  g.computeVertexNormals()
  return g
}
