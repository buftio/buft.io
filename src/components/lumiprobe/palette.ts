import { MeshStandardMaterial } from 'three'

export const tones = {
  bench: '#915344',
  apron: '#542840',
  carbon: '#3b3540',
  oxygen: '#c8553d',
  hydrogen: '#f7f0e6',
  bond: '#e6dbd0',
  ring: '#f2bb57',
  paper: '#fff3de',
  dish: '#e9e2ef',
  dishWell: '#d9d0e3',
  tin: '#9aa0ad',
  tinDark: '#6f7582',
  shell: '#4a4450',
  screen: '#dfe9e6',
  screenLit: '#fff1bf',
  key: '#f3ede6',
  board: '#82452f',
  clip: '#5c5563',
  glow: '#ffe6a3',
}

export const glowMaterial = new MeshStandardMaterial({
  color: tones.glow,
  emissive: '#ffd27a',
  emissiveIntensity: 0.55,
  roughness: 0.9,
})

export const recipes = [
  {
    base: '#8551b4',
    shoulder: '#cfafff',
    width: 1.19,
    taper: 0.98,
    neck: 0.14,
  },
  {
    base: '#178d86',
    shoulder: '#89e9c7',
    width: 1.27,
    taper: 0.68,
    neck: 0.12,
  },
  { base: '#c46a20', shoulder: '#ffcf67', width: 1.1, taper: 1.02, neck: 0.19 },
  {
    base: '#b24160',
    shoulder: '#ff988a',
    width: 1.34,
    taper: 0.83,
    neck: 0.13,
  },
  {
    base: '#3f699c',
    shoulder: '#a2ddef',
    width: 1.21,
    taper: 0.94,
    neck: 0.16,
  },
]
