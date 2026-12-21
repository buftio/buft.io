import { SetPiece } from '../../three/arrival'
import { plum, ivory } from '../../three/clay/finishes'
import { memo } from 'react'
import { Floodlights } from './floodlights'
import { Instanced, type Item, type Vec3 } from '../../three/clay/primitives'
import { worldPercent, type Point, type SceneState } from './types'
import { Beads } from './figures'
import { GOAL_HALF } from './football'

const navy = '#18364b'
const copper = '#b05f42'
const amber = '#ffaf36'
const position = (x: number, y: number, z: number): Vec3 => [x - 50, 135 - y, z]

function batch() {
  const items: Item[] = []
  function add(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    depth: number,
    turn = 0,
  ) {
    items.push({
      position: position(x, y, z),
      scale: [w, h, depth],
      rotation: [0, 0, turn],
      color,
    })
  }
  return { items, add }
}

const plinth = batch()
const trim = batch()
const lamps = batch()
const turf = batch()
const posts = batch()
const firs = batch()
const lights: Point[] = []

function terrace(side: number) {
  const home = side < 0
  const kit = home ? '#237acd' : '#d94940'
  const cx = home ? 12 : 95.3
  const width = home ? 11.2 : 7.8
  plinth.add(plum, cx, 221.5, -4, width + 1, 55, 3)
  plinth.add(navy, cx, 221, -2.8, width, 54, 2)
  for (let row = 0; row < 10; row++) {
    const y = 198.2 + row * 4.9
    trim.add('#425467', cx, y, -1.63, width - 1, 3.8, 0.4)
    trim.add('#687381', cx, y - 1.66, -1.31, width - 1, 0.48, 0.4)
  }
  const rail = cx + side * (width / 2 - 0.55)
  plinth.add(copper, rail, 221, -1.1, 1.1, 51, 1.4)
  trim.add(amber, rail - side * 0.24, 221, -0.33, 0.31, 50, 0.24)
  for (let row = 0; row < 6; row++)
    lamps.add(ivory, rail, 197 + row * 9.6, -0.24, 0.87, 0.87, 0.7)

  for (let i = 0; i < 15; i++) {
    const x = 50 + side * 31.4
    trim.add(i % 2 ? ivory : kit, x, 193.5 + i * 4, -1.92, 1.05, 3.87, 1.16)
    const tree = (home ? 2.7 : 84.6) + Math.cos(i * 4) * 0.81
    firs.add(
      i % 2 ? '#367369' : '#26465a',
      tree,
      195 + i * 3.67,
      -5,
      5.6,
      7,
      2.2,
    )
  }
  for (const end of [-1, 1]) {
    const y = 221.5 + end * 32.15
    if (home && end > 0) continue
    const x = home ? 8 : 94.25
    lights.push({ x, y })
    plinth.add(plum, x, y - end * 3.3, -3, 2.3, 7.7, 1.9)
    trim.add(copper, x, y - end * 3.3, -1.9, 0.66, 7.7, 0.6)
    plinth.add(plum, x, y, -2.3, 10.9, 6.4, 2.4)
    plinth.add(copper, x, y, -1.16, 10.2, 5.65, 1)
    plinth.add('#823d31', x, y, -0.75, 9.6, 5, 0.75)
    for (let n = 0; n < 8; n++) {
      const u = x + ((n % 4) - 1.5) * 2.26
      const v = y + (n < 4 ? 1.14 : -1.14)
      lamps.add(amber, u, v, -0.27, 2.11, 2.11, 1.13)
      lamps.add('#fff3ae', u - 0.07, v - 0.09, 0.09, 1.59, 1.59, 0.75)
    }
    const board = 221.5 + end * 33.25
    const stripes = end > 0 ? 3 : 6
    const centre = 50 + side * (end > 0 ? 28 : 20)
    plinth.add(navy, centre, board, -3, stripes * 4.1 + 1.2, 4.4, 2.4)
    for (let n = 0; n < stripes; n++) {
      const u = centre + side * (n - (stripes - 1) / 2) * 4.1
      trim.add(n % 2 ? kit : '#f5b043', u, board, -1.72, 3.98, 2.85, 0.48)
      trim.add(ivory, u - side * 0.75, board, -1.41, 0.6, 3, 0.24, side * 0.44)
    }
  }
}
terrace(-1)
terrace(1)

// A supporter left their striped scarf hanging over the last row.
plinth.add('#228dee', 12.7, 245.85, -0.31, 7.5, 1.55, 1.22)
for (const x of [10.1, 14.85]) {
  const y = x < 12 ? 248 : 247.22
  plinth.add('#228dee', x, y, 0.12, 1.68, 4.1, 0.95)
  for (const stripe of [-0.31, 0.91])
    trim.add(ivory, x, y + stripe, 0.65, 1.68, 0.63, 0.21)
  for (const offset of [-0.57, 0, 0.57])
    trim.add(ivory, x + offset, y + 2.31, 0.11, 0.3, 0.8, 0.41)
}

plinth.add(plum, 50, 222.1, -5.75, 66, 67.6, 3.4)
plinth.add('#136055', 50, 221.5, -3.26, 63, 64.4, 2.9)
plinth.add('#22445a', 50, 266.75, -1, 100, 1.5, 4)
trim.add('#d68149', 50, 266.13, 1.06, 99, 0.29, 0.24)

for (let i = 0; i < 8; i++) {
  turf.add(
    i % 2 ? '#238461' : '#31966c',
    50,
    191 + ((i + 0.5) * 61) / 8,
    -1.69,
    60,
    61 / 8,
    0.38,
  )
}
const chalk = '#d9eed1'
const mark = (x: number, y: number, w: number, h: number, turn = 0) =>
  turf.add(chalk, x, y, -1.38, w, h, 0.13, turn)
mark(50, 221.5, 58.6, 0.46)
mark(50, 221.5, 1.2, 1.2, Math.PI / 4)
for (let i = 0; i < 48; i++) {
  const a = (i * Math.PI) / 24
  mark(50 + Math.cos(a) * 8, 221.5 - Math.sin(a) * 8, 0.48, 1.12, a)
}
for (const side of [-1, 1]) {
  const x = 50 + side * 29.05
  trim.add('#b8ceb4', x, 221.5, -0.3, 0.7, 59.8, 2.4)
  trim.add(ivory, x, 221.5, 0.93, 0.7, 59.8, 0.14)
  for (const end of [-1, 1]) {
    const y = 221.5 + end * 29.55
    trim.add(ivory, 50 + side * 17.95, y, -0.3, 22.9, 0.7, 2.4)
    mark(
      50 + (side * (29 + GOAL_HALF)) / 2,
      221.5 + end * 24.5,
      29 - GOAL_HALF,
      0.36,
    )
    mark(50 + side * 13.75, 221.5 + end * 23.34, 0.49, 12.45)
    posts.add(
      ivory,
      50 + side * GOAL_HALF,
      221.5 + end * 26.75,
      0.85,
      1,
      4.5,
      1,
    )
    lamps.add(ivory, 50 + side * GOAL_HALF, 221.5 + end * 24.5, 0.85, 1, 1, 1)
  }
  mark(50, 221.5 + side * 17.12, 28, 0.48)
  posts.add(
    ivory,
    50,
    221.5 + side * 29,
    0.85,
    1,
    2 * GOAL_HALF + 0.93,
    1,
    Math.PI / 2,
  )
  turf.add('#174553', 50, 221.5 + side * 26.75, -1.22, 2 * GOAL_HALF, 4.5, 0.14)
}

export const FloodlightHalos = memo(function FloodlightHalos() {
  return lights.map(({ x, y }) => (
    <i
      key={x + '-' + y}
      className="spera-floodlight"
      aria-hidden="true"
      style={{ left: x + '%', top: worldPercent(y) + '%' }}
    />
  ))
})

type GoalProps = Pick<
  SceneState,
  'goalAge' | 'goalAt' | 'pitchLive' | 'reduced' | 'reaction'
>

function Net({
  end,
  goalAt,
  goalAge,
  reduced,
  reaction,
}: GoalProps & { end: number }) {
  const side = reaction === 'cheer' ? -1 : 1
  const active = goalAt && end === side
  const pull =
    active && !reduced && goalAge < 0.58
      ? Math.sin(goalAge * 23) * Math.pow(1 - goalAge / 0.58, 2) * 2.2
      : 0
  return (
    <mesh position={position(50, 221.5 + end * 26.75, -0.81)}>
      <planeGeometry args={[2 * GOAL_HALF, 4.5, 36, 4]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={{
          uEnd: { value: end },
          uHit: { value: (goalAt?.x ?? 50) - 50 },
          uPull: { value: pull },
        }}
        vertexShader={`
      uniform float uEnd;
      uniform float uHit;
      uniform float uPull;
      varying vec2 grid;
      void main(){
        grid=uv*vec2(15.,4.);
        vec3 p=position;
        float dx=p.x-uHit;
        float anchored=1.-smoothstep(7.1,9.,abs(p.x));
        float stretch=(.5-uEnd*(uv.y-.5))*anchored*exp(-.1*dx*dx);
        p.y-=uEnd*stretch*uPull;
        p.x-=dx*stretch*uPull*.08;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`}
        fragmentShader={`
      varying vec2 grid;
      void main(){
        vec2 d=abs(fract(grid+.5)-.5)/max(fwidth(grid),vec2(.002));
        float coverage=1.-smoothstep(.14,.86,min(d.x,d.y));
        gl_FragColor=vec4(.8,.93,.87,coverage*.91);
      }`}
      />
    </mesh>
  )
}
export const Stadium = memo(function Stadium(props: GoalProps) {
  return (
    <>
      <Instanced shape="box" items={plinth.items} />
      <Instanced shape="slab" items={trim.items} />
      <Instanced shape="slab" items={turf.items} castShadow={false} />
      <Instanced shape="cone" items={firs.items} castShadow={false} />
      <Instanced shape="cylinder" items={posts.items} />
      <Beads lit items={lamps.items} />
      <SetPiece from={[0, 17, 0]} start={0.03} end={0.79}>
        <Net end={-1} {...props} />
      </SetPiece>
      <SetPiece from={[0, -17, 0]} start={0.1} end={0.88}>
        <Net end={1} {...props} />
      </SetPiece>
      <Floodlights
        on={props.pitchLive}
        end={props.reaction === 'cheer' ? 1 : -1}
        reduced={props.reduced}
        flash={
          props.goalAt
            ? Math.max(0, Math.sin(props.goalAge * 7.3)) *
              (1 - Math.min(1, props.goalAge / 0.71))
            : 0
        }
      />
    </>
  )
})
