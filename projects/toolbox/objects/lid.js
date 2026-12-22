// The toolbox's lid, drawn as it prints: top face on the bed, the hinge axis along x through the origin's y, the
// plate lying behind it. Turned over on the hinge it shuts on the base. Every size is the base's (base.json).
import jscad from '@jscad/modeling'
import { chamfered, xcyl, box, hinges } from './base.js'
const { translate } = jscad.transforms
const { hull } = jscad.hulls

export function main (v) {
  const b = v.base
  const reach = b.knuckle_r + b.hinge_gap
  const plate = translate([0, reach + b.depth / 2, 0],
    chamfered(b.width, b.depth, b.corner_r, b.lid_thick, v.chamfer, b.segments))
  const adds = []
  const cuts = []
  for (const { c } of hinges(b)) {
    const x0 = c - b.lid_knuckle / 2
    const x1 = c + b.lid_knuckle / 2
    // The knuckle, squared off down to the bed so it prints without support, and a flat arm from it into the
    // plate's back edge. The arm is no part of the hull: a web under it would cut into the base's back wall.
    adds.push(
      hull(xcyl(b.knuckle_r, x0, x1, 0, b.knuckle_r, b.segments), box(x0, x1, -b.knuckle_r, b.knuckle_r, 0, b.lid_thick)),
      box(x0, x1, 0, reach + b.wall, 0, b.lid_thick))
    cuts.push(v.fixings.hole('M3', { depth: b.lid_knuckle, into: '+x', at: [x0, 0, b.knuckle_r] }))
  }
  return v.ops.subtract(v.ops.union(plate, ...adds), ...cuts)
}
