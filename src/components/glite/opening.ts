import { Group, type Object3D, type Vector3 } from 'three'
import { remaining } from '../../three/arrival'

const leftAngle = (t: number) => 1.16 * remaining(t, 0.17, 0.85)
const backAngle = (t: number) => -1.23 * remaining(t, 0.04, 0.76)
const leftX = -2.3
const backZ = -2

// Carry both hooks with the folding walls. Keeping the sag between the
// hooks preserves the wire, bulbs and their halos as a single batch.
export function attachLights(left: Vector3, right: Vector3) {
  const axis = right.clone().sub(left)
  const length = axis.length()
  axis.normalize()
  const start = left.clone(),
    span = right.clone()
  return (lights: Group, t: number) => {
    const a = leftAngle(t),
      b = backAngle(t)
    const x = left.x - leftX,
      z = right.z - backZ
    start.set(
      leftX + x * Math.cos(a) - left.y * Math.sin(a),
      x * Math.sin(a) + left.y * Math.cos(a),
      left.z,
    )
    span
      .set(
        right.x,
        right.y * Math.cos(b) - z * Math.sin(b),
        backZ + right.y * Math.sin(b) + z * Math.cos(b),
      )
      .sub(start)
    const scale = span.length() / length
    lights.quaternion.setFromUnitVectors(axis, span.normalize())
    lights.scale.setScalar(scale)
    lights.position
      .copy(left)
      .applyQuaternion(lights.quaternion)
      .multiplyScalar(-scale)
      .add(start)
  }
}

export function openCafe(scene: Object3D, room: Group) {
  // The shelf travels with its wall. Give each wall a hinge at floor level.
  function hinge(x: number, z: number, names: string[]) {
    const rail = new Group()
    rail.position.set(x, 0, z)
    for (const name of names) {
      const panel = room.getObjectByName(name)
      if (panel) {
        panel.position.sub(rail.position)
        rail.add(panel)
      }
    }
    room.add(rail)
    return rail
  }
  const back = hinge(0, backZ, ['BackWall'])
  const side = hinge(leftX, 0, ['SideWall', 'Shelf', 'ShelfPot'])
  function seat(who: string, stool: string) {
    const guest = scene.getObjectByName(who)!
    const chair = scene.getObjectByName(stool)!
    const x = guest.position.x
    const z = guest.position.z
    return (slide: number) => {
      guest.position.set(x * (1 + slide * 0.45), 0, z * (1 + slide * 0.22))
      chair.position.copy(guest.position)
    }
  }
  const girl = seat('Learner', 'StoolA')
  const tutor = seat('Tutor', 'StoolB')
  return (time: number) => {
    back.rotation.x = backAngle(time)
    side.rotation.z = leftAngle(time)
    girl(remaining(time, 0.25, 0.93))
    tutor(remaining(time, 0.18, 0.89))
  }
}
