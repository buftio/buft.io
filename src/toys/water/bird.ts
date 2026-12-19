import * as THREE from 'three'
import { bed, clamp, pools, type Point } from './channels'
import { Sculpt } from '../sculpt'

const down = '#ff9a32',
  sunset = '#df5417',
  ink = '#221b30',
  coat = '#454057',
  cream = '#fff5d0',
  feet = '#954c21'
const place = pools[0]
const ease = (n: number) => n * n * (3 - 2 * n)

export function redstart(parent: THREE.Group, glow: THREE.Texture) {
  const bird = new THREE.Group()
  const body = new THREE.Group()
  const neck = new THREE.Group()
  const chest = new Sculpt(),
    face = new Sculpt(),
    eyes = new Sculpt(),
    tail = new Sculpt(),
    claws = new Sculpt()
  parent.add(bird)
  bird.add(body)
  body.add(neck)
  bird.rotation.y = 0.49
  body.position.y = 0.229
  neck.position.set(-0.128, 0.162, 0)
  chest.ball(sunset, [0, 0, 0], [0.29, 0.214, 0.207], [0, 0, -0.27], 20)
  chest.ball(down, [-0.06, -0.017, 0], [0.248, 0.196, 0.208], [0, 0, -0.19], 20)
  chest.ball(cream, [-0.019, -0.085, 0], [0.222, 0.135, 0.179], [0, 0, -0.24])
  chest.ball(coat, [0.077, 0.079, 0], [0.25, 0.155, 0.179], [0, 0, -0.26])
  face.ball(ink, [0, 0, 0], [0.213, 0.195, 0.199], [0, 0, 0], 20)
  face.ball(cream, [-0.055, 0.111, 0], [0.148, 0.101, 0.141], [0, 0, -0.16], 20)
  face.ball('#403446', [0.086, 0.066, 0], [0.137, 0.15, 0.184], [0, 0, -0.35])
  face.stick(
    '#ffae39',
    [-0.173, -0.024, 0],
    [-0.342, -0.049, 0],
    0.082,
    0.014,
    6,
  )
  face.stick('#b55822', [-0.173, -0.069, 0], [-0.32, -0.049, 0], 0.059, 0.02, 5)
  const wings: THREE.Mesh[] = []
  for (const d of [-1, 1]) {
    eyes.ball('#db9142', [-0.116, 0.019, d * 0.153], [0.066, 0.073, 0.046])
    eyes.ball('#100d18', [-0.125, 0.019, d * 0.164], [0.061, 0.064, 0.039])
    eyes.ball('#fff9de', [-0.148, 0.044, d * 0.195], [0.021, 0.019, 0.013])
    const wing = new Sculpt()
    wing.ball(
      ink,
      [0.088, -0.026, d * 0.033],
      [0.223, 0.112, 0.062],
      [0, 0, -0.26],
    )
    wing.ball(
      coat,
      [0.028, -0.011, d * 0.057],
      [0.148, 0.107, 0.052],
      [0, 0, -0.21],
    )
    wing.ball(
      cream,
      [0.059, 0.003, d * 0.091],
      [0.1, 0.026, 0.028],
      [0, 0, -0.43],
    )
    for (let i = 0; i < 3; i++)
      wing.ball(
        i === 1 ? '#686174' : coat,
        [0.152 + i * 0.027, -0.07 + i * 0.032, d * 0.058],
        [0.144, 0.025, 0.021],
        [0, 0, -0.35],
      )
    const arm = wing.mesh(body)
    arm.position.set(-0.017, 0.05, d * 0.138)
    wings.push(arm)
    tail.ball(
      sunset,
      [0.192, 0, d * 0.042],
      [0.217, 0.035, 0.058],
      [0, d * -0.111, 0],
    )
    tail.ball(
      ink,
      [0.21, 0.017, d * 0.049],
      [0.177, 0.032, 0.049],
      [0, d * -0.111, 0],
    )
    tail.ball('#f5732f', [0.37, 0.006, d * 0.078], [0.061, 0.025, 0.035])
    claws.stick(feet, [0, 0.136, d * 0.078], [-0.012, 0.023, d * 0.081], 0.016)
    for (const toe of [-1, 1])
      claws.stick(
        feet,
        [-0.012, 0.023, d * 0.081],
        [-0.115, 0.013, d * 0.081 + toe * 0.042],
        0.014,
        0.47,
      )
    claws.stick(
      feet,
      [-0.012, 0.023, d * 0.081],
      [0.062, 0.015, d * 0.081],
      0.013,
      0.61,
    )
  }
  const gaze = eyes.mesh(neck)
  const plume = tail.mesh(body)
  plume.position.set(0.135, 0.024, 0)
  for (const m of [
    gaze,
    plume,
    claws.mesh(bird),
    chest.mesh(body),
    face.mesh(neck),
    ...wings,
  ])
    m.castShadow = false
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.08, 0.766),
    new THREE.MeshBasicMaterial({
      color: '#24101a',
      transparent: true,
      map: glow,
      opacity: 0.79,
      depthWrite: false,
    }),
  )
  shadow.rotation.x = -Math.PI / 2 + 0.091
  parent.add(shadow)
  const at = { x: 0, z: 0 }
  let last = -999,
    peck = 0,
    head = 0
  function move(
    now: number,
    arrived: number,
    gesture: number,
    look: Point | null,
    still: boolean,
  ) {
    const fed = now >= arrived
    const onLanding = now - arrived
    const age = Math.min(onLanding >= 0 ? onLanding : 1e6, now - gesture)
    const first = still ? Number(fed) : ease(clamp((onLanding - 0.16) / 0.48))
    const hop = still ? 0 : clamp((age - 0.16) / 0.48)
    const jump = 4 * hop * (1 - hop)
    const shake = still ? 0 : clamp(1 - Math.abs(age - 1.1) * 2.38)
    const attention =
      !still && look && Math.hypot(look.x - at.x, look.z - at.z) < 2.5
    at.x = place.x + 0.669 - 0.558 * first
    at.z = place.z - 0.138 + 0.178 * first
    const breathe = still ? 0 : Math.sin(now * 3.5)
    const t = still ? 0 : now
    const dt = Math.min(0.12, Math.max(0, now - last))
    last = now
    const pulse =
      1 - Math.min(1, Math.abs(age - 0.125) * 8, Math.abs(age - 0.67) * 9)
    const ruffle = shake * Math.sin(37 * age)
    const light = first * 0.13
    const y = bed(at.z) + 0.021 - light
    bird.position.set(at.x, y + jump * 0.28, at.z)
    bird.scale.setScalar(1.245)
    body.position.y = 0.227 + breathe * 0.006 - pulse * 0.044 + ruffle * 0.047
    body.rotation.z = -0.029 - 0.16 * shake + ruffle * 0.19 + jump * 0.19
    body.rotation.x = ruffle * 0.17
    const idle = Math.pow(Math.max(0, Math.cos(t * 1.71 - 0.59)), 24)
    const aim = attention ? Math.atan2(look.z - at.z, at.x - look.x) - 0.56 : 0
    head +=
      (Math.max(-0.67, Math.min(0.67, aim)) - head) * (1 - Math.exp(-9 * dt))
    const dip = still
      ? 0
      : 0.37 * idle + 0.212 * Math.sin(now * 1.37) - 0.29 * (age < 0.16 ? 1 : 0)
    peck += (dip - peck) * (1 - Math.exp(-8 * dt))
    neck.rotation.set(
      ruffle * 0.28,
      head + 0.13 * Math.sin(t * 2.13),
      peck - 0.16 + shake * 0.19,
    )
    plume.rotation.z = 0.21 + 0.18 * Math.sin(t * 3) - jump * 0.39 - 0.17 * idle
    gaze.scale.y = still
      ? 1
      : Math.max(0.065, 1 - Math.pow(Math.max(0, Math.sin(t * 1.51)), 440))
    for (let i = 0; i < 2; i++) {
      const d = i * 2 - 1
      wings[i].rotation.x =
        -d *
        (jump * (0.83 + 0.41 * Math.cos(25 * t)) +
          shake * (0.71 + 0.47 * Math.sin(38 * t)))
      wings[i].position.z = d * (0.14 + 0.104 * jump + 0.048 * shake)
    }
    shadow.position.set(at.x, bed(at.z) + 0.015 - 0.037 * first, at.z)
    shadow.material.opacity = 0.89 - 0.39 * jump - 0.27 * first
    return { x: at.x, z: at.z, h: bird.position.y + 0.339 - bed(at.z) }
  }
  return { move }
}
