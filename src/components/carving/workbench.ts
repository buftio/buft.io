import * as THREE from 'three'
import { redstart } from '../spring/bird'
import { bed, pools } from '../spring/channels'
import { grain } from '../spring/slate'
import { attachFilm } from '../../three/canvas/film'
import { release } from '../../three/canvas/release'
import { glowMap } from '../spring/sculpt'
import type { Block } from './block'
import type { Pose } from './pose'
import { optic } from './optic'
import { stand } from './stand'
import {
  type Motion,
  type StudioView,
  type Table,
  cos,
  sin,
  bench,
} from './table'
import { chisels } from './tools'
import { soapstone } from './stone'
import { chips } from './chips'
import { desk } from './materials'
import { foliage } from './maple'
import { fireside } from './fireside'

function visitor(root: THREE.Group, glow: THREE.Texture, table: Table) {
  const perch = new THREE.Group()
  const bird = redstart(perch, glow)
  const x = pools[0].x + 0.669,
    z = pools[0].z - 0.138
  root.add(perch)
  return (frame: Motion) => {
    const { t, still, pointer, hop } = frame
    perch.position.set(table.birdX - x, bench - bed(z) + 0.02, table.birdZ - z)
    const look = pointer
      ? {
          x: x + 0.37 * (pointer.x - table.birdX),
          z: z + 0.37 * (pointer.z - table.birdZ),
        }
      : null
    bird.move(t, Infinity, hop, look, still)
  }
}

export async function workbench(
  canvas: HTMLCanvasElement,
  table: Table,
  stone: Block,
  pose: Pose,
): Promise<StudioView> {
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
  })
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 80)
  camera.position.set(0, cos * 20, sin * 20)
  camera.lookAt(0, 0, 0)
  const scene = new THREE.Scene()
  const finish = attachFilm(scene, renderer, 'stone')
  scene.background = new THREE.Color('#292039')
  const root = new THREE.Group()
  const key = new THREE.DirectionalLight('#ffd19e', 3.12)
  key.position.set(-6.8, 7.1, -5.4)
  const rim = new THREE.DirectionalLight('#ffe4d1', 1.11)
  rim.position.set(4, 3, 2)
  const sky = new THREE.HemisphereLight('#dcedff', '#784757', 1.12)
  scene.add(root, key, rim, sky)
  for (const light of [key, rim, sky]) light.layers.enable(1)
  key.castShadow = true
  Object.assign(key.shadow.camera, {
    near: 0.1,
    far: 26,
    left: -7.6,
    right: 7.6,
    top: 7.6,
    bottom: -7.6,
  })
  key.shadow.bias = -0.00018
  key.shadow.normalBias = 0.006
  key.shadow.radius = 2.5
  key.shadow.mapSize.set(1024, 1024)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.type = THREE.PCFShadowMap
  const noise = grain(),
    glow = glowMap()
  const lamp = new THREE.Vector4()
  const hover = { value: 0 }
  const water = desk(root, noise, lamp, hover)
  const rock = soapstone(root, stone, pose, noise, lamp)
  const disk = stand(root)
  const lens = optic(scene, renderer, camera, table)
  const maple = foliage(root, table)
  const props = fireside(root, table, glow, lamp)
  const tools = chisels(root, table, pose)
  root.getObjectByName('in-hand')!.traverse((item) => {
    item.castShadow = false
  })
  const dust = chips(root, stone, pose)
  const bird = visitor(root, glow, table)
  let old = ''
  let warmed = false
  let warm = 0
  const touch = window.matchMedia('(any-pointer:coarse)').matches
  function warmLens() {
    warm = 0
    if (!warmed && !document.hidden) {
      lens.prepare()
      warmed = true
    }
  }
  function resize() {
    const { width: w, height: h, scale: s, middle } = table
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, 2.25, Math.sqrt(2600000 / (w * h))),
    )
    renderer.setSize(w, h, false)
    camera.left = -w / (2 * s)
    camera.right = -camera.left
    camera.top = middle / s
    camera.bottom = (middle - h) / s
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    renderer.shadowMap.needsUpdate = true
  }
  function render(frame: Motion) {
    const mark = frame.tool + Boolean(frame.pointer)
    if (mark !== old || frame.t - frame.hop < 1.5)
      renderer.shadowMap.needsUpdate = true
    old = mark
    props(frame)
    maple(frame.still ? 0 : frame.t)
    const low = frame.lowLight ? 1 : 0
    const desired = 7.1 - 4.82 * low
    if (Math.abs(key.position.y - desired) > 0.003) {
      key.position.y = frame.still
        ? desired
        : THREE.MathUtils.damp(key.position.y, desired, 13, frame.dt)
      renderer.shadowMap.needsUpdate = true
    }
    rock.fall(frame)
    if (rock.update(frame)) renderer.shadowMap.needsUpdate = true
    tools(frame)
    disk.rotation.y = 2 * Math.atan2(pose.rotation.y, pose.rotation.w)
    hover.value = Number(frame.inspecting)
    dust.update(frame)
    bird(frame)
    water(frame.still ? 0 : frame.t)
    if (frame.lens) warmed = true
    lens.update(frame)
    renderer.render(scene, camera)
    if (!warmed && touch && !warm) warm = requestAnimationFrame(warmLens)
  }
  function dispose() {
    cancelAnimationFrame(warm)
    lens.dispose()
    key.shadow.dispose()
    finish()
    release(scene, renderer)
    renderer.dispose()
  }
  resize()
  try {
    await renderer.compileAsync(scene, camera)
  } catch (error) {
    dispose()
    throw error
  }
  return { render, resize, chips: dust.burst, drop: rock.drop, dispose }
}
