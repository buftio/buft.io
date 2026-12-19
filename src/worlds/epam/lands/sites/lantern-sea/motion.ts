import { fleet, hook, sleeper, swimmer } from './afloat'
import { band, moored, raft, seam, shore } from './moored'
import type { Rig } from './rig'

export function animate(r: Rig, t: number, zoom: number, dim: number) {
  const k = 1 + Math.min(1, Math.max(0, (0.16 - zoom) / 0.08)) * 0.8
  moored(r, t, k, dim)
  fleet(r, t, k, dim)
  hook(r, t, dim)
  sleeper(r, t, dim)
  shore(r, t, k, dim)
  seam(r, t, dim)
  raft(r, t, dim)
  swimmer(r, t, dim)
  band(r, t, 1 - Math.min(1, dim * 4))
  for (const mesh of [
    r.paper,
    r.frame,
    r.glow,
    r.boats,
    r.folk,
    r.nets,
    r.rings,
    r.zeds,
    r.posts,
    r.band,
    r.notes,
  ]) {
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
  r.lines.geometry.getAttribute('position').needsUpdate = true
  const fine = zoom > 0.13
  r.lines.visible = fine
  r.notes.visible = fine
  r.zeds.visible = fine
}
