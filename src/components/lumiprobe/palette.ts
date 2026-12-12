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
