// A bin that stands in the toolbox's base: a tub sized from the base's inside (base.json), a gap all round.
import { chamfered, slab } from './base.js'

export function main (v) {
  const seg = v.base.segments
  return v.ops.subtract(
    chamfered(v.width, v.depth, v.corner_r, v.height, v.chamfer, seg),
    slab(v.width - v.wall * 2, v.depth - v.wall * 2, v.corner_r - v.wall, v.floor, v.height, seg))
}
