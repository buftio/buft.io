import * as THREE from 'three'
import {
  grade,
  type Point,
  Channels,
  edge,
  pools,
  bed,
  clamp,
} from './channels'
import type { View, Frame } from './playing'
import { redstart } from './bird'
import { wheel, flower } from './mill'
import { traveller } from './leaf'
import { chips } from './dust'
import { skyLights, fireflies } from './lanterns'
import { island } from './island'
import { sanctuary } from './shrine'
import { grain, tablet } from './slate'
import { attachFilm } from '../../three/canvas/film'
import { release } from '../../three/canvas/release'
import { glowMap } from '../sculpt'
import { tarn } from './tarn'

export async function stage(
  canvas: HTMLCanvasElement,
  channels: Channels,
): Promise<View> {
  // Keep input and the first paint responsive while building the diorama.
  const scheduler = (
    window as Window & { scheduler?: { yield?: () => Promise<void> } }
  ).scheduler
  let startTime = performance.now()
  async function breathe() {
    if (performance.now() - startTime < 9) return
    if (scheduler?.yield) await scheduler.yield()
    else await new Promise<void>((resolve) => setTimeout(resolve, 0))
    startTime = performance.now()
  }
  const context = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
  })
  if (!context) throw new Error('WebGL unavailable')
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context,
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scene = new THREE.Scene()
  const finish = attachFilm(scene, renderer, 'spring')
  scene.background = new THREE.Color('#54335b')
  scene.fog = new THREE.Fog('#853446', 23.4, 41)
  const world = new THREE.Group(),
    stone = new THREE.Group()
  scene.add(world, stone)
  const camera = new THREE.PerspectiveCamera(23, 1, 1, 90)
  const lamp = new THREE.DirectionalLight('#ffb76e', 3.52)
  lamp.position.set(-8.6, 7.76, -6.21)
  lamp.castShadow = true
  Object.assign(lamp.shadow.camera, {
    near: 1,
    far: 24,
    top: 5.6,
    bottom: -5.6,
    left: -5.61,
    right: 5.61,
  })
  lamp.shadow.normalBias = 0.018
  lamp.shadow.bias = -0.00056
  lamp.shadow.radius = 2
  lamp.shadow.mapSize.set(1024, 1024)
  const fill = new THREE.DirectionalLight('#ffd6cf', 0.62)
  fill.position.set(2, 2, 4)
  const bounce = new THREE.HemisphereLight('#bfc9ff', '#8c6383', 1.19)
  const dusk = lamp.color.clone(),
    blue = new THREE.Color('#83b8ff')
  const haze = scene.fog.color.clone(),
    ink = new THREE.Color('#422654')
  scene.add(lamp, fill, bounce)
  const noise = grain(),
    glow = glowMap()
  await breathe()
  const water = tarn(scene, noise, glow)
  await breathe()
  const slab = tablet(world, channels, noise)
  await breathe()
  island(stone, glow)
  await breathe()
  const shine = sanctuary(stone, glow)
  const lanterns = skyLights(world)
  const motes = fireflies(world)
  const bird = redstart(world, glow)
  await breathe()
  const mill = wheel(world, glow)
  const bud = flower(world, glow)
  const dust = chips(world)
  const leaf = traveller(world, channels, slab.wave)
  let selected: Point | null = null,
    lastWheel = -100
  const mark = (tone: string) => {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(0.131, 0.147, 32),
      new THREE.MeshBasicMaterial({
        color: tone,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      }),
    )
    m.rotation.x = -Math.PI / 2 + 0.091
    world.add(m)
    return m
  }
  const chisel = mark('#fff2bc'),
    bead = mark('#94ffff')
  let perch = { x: 0, z: 0, h: 0 }
  const ray = new THREE.Raycaster()
  const contact = new THREE.Plane(new THREE.Vector3(0, 1, grade).normalize(), 0)
  const target = new THREE.Vector3()
  let reflect = true
  let rect = canvas.getBoundingClientRect()
  function resize() {
    rect = canvas.getBoundingClientRect()
    const { width: w, height: h } = rect
    if (!w || !h) return
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 2, Math.sqrt(2400000 / (w * h))),
    )
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const visible = Math.max(9.08, 8.53 / camera.aspect)
    camera.fov = (2 * Math.atan(visible / 40) * 180) / Math.PI
    camera.position.set(-2.43, 14.08, 14.03)
    camera.lookAt(-0.237, 0.31, 0)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    reflect = true
  }
  function reflection() {
    world.visible = false
    water.reflect(renderer, camera)
    world.visible = true
    reflect = false
  }
  try {
    resize()
    await breathe()
    await renderer.compileAsync(scene, camera)
    await breathe()
    reflection()
    await breathe()
  } catch (error) {
    dispose()
    throw error
  }
  function pick(x: number, y: number) {
    ray.setFromCamera(
      new THREE.Vector2(
        ((x - rect.left) / rect.width) * 2 - 1,
        1 - ((y - rect.top) / rect.height) * 2,
      ),
      camera,
    )
    const p = ray.ray.intersectPlane(contact, target)
    if (!p) return null
    return { x: p.x, z: p.z }
  }
  function project(p: Point, h = 0) {
    target.set(p.x, h - p.z * grade, p.z).project(camera)
    return {
      x: (rect.width * (target.x + 1)) / 2,
      y: (rect.height * (1 - target.y)) / 2,
    }
  }
  function hit(x: number, y: number) {
    const near = (p: Point, h: number, r: number) => {
      const pos = project(p, h)
      const right = project({ x: p.x + r, z: p.z }, h)
      return (
        Math.hypot(x - pos.x, y - pos.y) <
        Math.max(20, Math.abs(right.x - pos.x))
      )
    }
    if (near(perch, perch.h, 0.46)) return 0
    if (near({ x: -3.628, z: pools[1].z }, -0.586, 0.64)) return 1
    if (near(pools[2], 0.204, 0.489)) return 2
    return -1
  }
  function render({ now, delta, still, pointer, carving, start, taps }: Frame) {
    const t = still ? 0 : now
    const [bath, , lotus] = channels.fills
    const split = channels.fills.filter((v) => v <= now).length - 1
    const duskProgress = still
      ? Number(split === 2)
      : clamp((now - Math.max(...channels.fills)) * 0.37)
    slab.update(now)
    const night = duskProgress ** 2 * (3 - 2 * duskProgress)
    lamp.color.copy(dusk).lerp(blue, night)
    lamp.intensity = 3.52 - 1.59 * night
    fill.intensity = 0.62 + 0.071 * night
    bounce.intensity = 1.19 - 0.58 * night
    scene.fog!.color.copy(haze).lerp(ink, night)
    lanterns(t, night)
    motes(t, night, renderer.getPixelRatio())
    shine(t, night)
    water.update(t, night, clamp((now - channels.spill) * 2))
    perch = bird.move(now, bath, taps[0], pointer, still)
    mill(now, channels.spill, delta, still, taps[1], split)
    bud(now, lotus, still, taps[2])
    dust.update(now, bath, taps[0], still)
    leaf(
      now,
      still,
      carving,
      (!!start && start !== selected) || taps[1] !== lastWheel,
    )
    selected = start
    lastWheel = taps[1]
    chisel.visible = !!pointer && edge(pointer.x, pointer.z) > 0.026
    if (pointer) {
      chisel.position.set(pointer.x, bed(pointer.z) + 0.046, pointer.z)
      chisel.scale.setScalar(carving ? 0.79 : 1)
    }
    bead.visible = !!start
    if (start) {
      bead.position.set(start.x, bed(start.z) + 0.04, start.z)
      bead.scale.setScalar(1.6 + 0.26 * Math.cos(t * 5))
    }
    if (reflect) reflection()
    renderer.render(scene, camera)
  }
  function dispose() {
    lamp.shadow.dispose()
    finish()
    release(scene, renderer)
    water.dispose()
    renderer.dispose()
  }
  return {
    pick,
    hit,
    resize,
    render,
    dispose,
    wave: slab.wave,
    chips: dust.burst,
  }
}
