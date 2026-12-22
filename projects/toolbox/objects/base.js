// The toolbox's base: a tub with rounded upright corners, and two hinges' lugs on its back wall. Each hinge is a
// yoke: a lug under the screw's head, the lid's knuckle between, and a lug that holds the nut. Holes and the nut's
// pocket come from v.fixings, named by the thread. Z is up, the bed is z = 0.
import jscad from '@jscad/modeling'
const { cuboid, cylinder, roundedRectangle } = jscad.primitives
const { extrudeLinear } = jscad.extrusions
const { translate, rotateY } = jscad.transforms
const { hull } = jscad.hulls

// A slab w by d with rounded upright corners, from z0 up by h
export const slab = (w, d, r, z0, h, seg) =>
  translate([0, 0, z0], extrudeLinear({ height: h }, roundedRectangle({ size: [w, d], roundRadius: r, segments: seg })))

// The same, with its bottom edge chamfered by c
export const chamfered = (w, d, r, h, c, seg) =>
  hull(slab(w - c * 2, d - c * 2, r - c, 0, c, seg), slab(w, d, r, c, h - c, seg))

// A cylinder lying along x from x0 to x1, its axis at (y, z)
export const xcyl = (r, x0, x1, y, z, seg) =>
  translate([(x0 + x1) / 2, y, z], rotateY(Math.PI / 2, cylinder({ radius: r, height: Math.abs(x1 - x0), segments: seg })))

// A block between two corners
export const box = (x0, x1, y0, y1, z0, z1) =>
  cuboid({ size: [Math.abs(x1 - x0), y1 - y0, z1 - z0], center: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] })

// The two hinges: s is which side (and the way out from the middle), c the middle of the lid's knuckle
export const hinges = (b) => [-1, 1].map(s => ({ s, c: s * b.hinge_x }))

const into = (s) => (s > 0 ? '+x' : '-x')

export function main (v) {
  const tub = v.ops.subtract(
    chamfered(v.width, v.depth, v.corner_r, v.height, v.chamfer, v.segments),
    slab(v.width - v.wall * 2, v.depth - v.wall * 2, v.corner_r - v.wall, v.floor, v.height, v.segments))

  const back = v.depth / 2
  const reach = v.knuckle_r + v.hinge_gap
  // A lug: a knuckle on the hinge axis, on a gusset that meets the wall far enough down to print without support
  const lug = (x0, x1) => hull(
    xcyl(v.knuckle_r, x0, x1, v.hinge_y, v.hinge_z, v.segments),
    box(x0, x1, back - v.wall, back, v.hinge_z - reach * 2 - v.knuckle_r, v.hinge_z))

  const adds = []
  const cuts = []
  for (const { s, c } of hinges(v)) {
    const half = v.lid_knuckle / 2 + v.hinge_gap
    const headIn = c + s * half
    const headOut = headIn + s * v.lug_head
    const nutIn = c - s * half
    const nutOut = nutIn - s * v.lug_nut
    adds.push(lug(headIn, headOut), lug(nutIn, nutOut))
    cuts.push(
      v.fixings.hole('M3', { depth: v.lug_head, into: into(-s), at: [headOut, v.hinge_y, v.hinge_z] }),
      v.fixings.hole('M3', { depth: v.lug_nut, into: into(-s), at: [nutIn, v.hinge_y, v.hinge_z] }),
      v.fixings.nutPocket('M3', { into: into(s), at: [nutOut, v.hinge_y, v.hinge_z] }))
  }
  return v.ops.subtract(v.ops.union(tub, ...adds), ...cuts)
}
