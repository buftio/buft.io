import { projects } from '../../lib/projects.ts'

// Per-lotus state the CPU writes each frame and the petal, flame and pool
// shaders read by gl_InstanceID. The offsets below are the GLSL components.

// blooms: one vec4 per lotus, written by Flower.
export const bloomStride = 4
export const bloomAt = {
  scale: 0, // .x size of the lotus
  opening: 1, // .y how far its petals are open
  raised: 2, // .z the miniature's scale as it rises
  clearance: 3, // .w petal angle that clears the miniature
} as const

// floatPose: one vec3 per lotus, written by floatLotus from waves and ripples.
export const poseStride = 3
export const poseAt = {
  pitch: 0, // .x
  lift: 1, // .y
  roll: 2, // .z
} as const

export const bloomsUniform = `uniform vec4 blooms[${projects.length}];`
export const poseUniform = `uniform vec3 floatPose[${projects.length}];`
export const lanternUniform = `uniform vec3 lantern[${projects.length}];`

// The far bank lights first, then the two near flowers, ending at Glite.
const delays = [0.145, 0.094, 0.061, 0.025, 0, 0.013, 0.043, 0.078, 0.119]
export const ignition = projects.map((_, i) => delays[i] ?? 0)

// Linear project color in rgb, with a visit remembered in w.
export const projectLightUniform = `uniform vec4 projectLight[${projects.length}];`
