// useFrame priorities, in the order the lake runs them each frame. Each step
// reads what the one before it wrote.
export const frameOrder = {
  // The approaching camera and the valley read the same opening pose.
  opening: -1.25,
  // CameraRail moves the camera and advances the bloom of a crossing.
  rail: -1,
  // LakeLife jumps the koi, whose splashes add ripples.
  life: -0.75,
  // Valley advances the clock, the sky and the ripples for every material.
  valley: -0.5,
  // Lotuses sample each lotus's float pose from those ripples.
  float: -0.25,
  // Each Flower reads its pose and writes its bloom; so does every
  // default-priority frame callback in the lake.
  flower: 0,
} as const

// During a crossing the lotus miniature draws on this layer, and LakeLight
// switches the camera to it once the lake has cleared. The film's screen
// enables every layer so its passes still draw then.
export const crossingLayer = 1
