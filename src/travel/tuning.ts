type Point = [x: number, y: number]

// How the camera finds one world during travel. Each world keeps its own in
// src/worlds/<id>/travel.ts, beside the classes its selectors name.
export type Tuning = {
  // Where to aim when the world's marker isn't on screen.
  aim?: (mobile: boolean) => Point
  // On a matched cut, aim this share of the marker's width above its center.
  aimLift?: number
  // Share of the camera push this scene allows during a matched cut.
  bridgeLimit?: (portrait: boolean) => number
  // On a matched cut, zoom onto this element.
  matchShot?: { target?: string; zoom: number; mobileZoom?: number }
  // Arrival zoom when the football pass carries the visitor in.
  passZoom?: number
  // What to frame without a match shot, given the crossing in play.
  sceneTarget?: (crossing?: string) => string
  // The live control a doorway arrival follows, given the prop in flight.
  landmark?: (flight?: string) => string
  // Where a doorway arrival lands before any 3D target is ready, given the
  // world it came through.
  arrival?: (portrait: boolean, through?: string) => Point
  // The lake light's opening as the lotus blooms into this world.
  aperture?: [x: number, y: number, scaleX: number, scaleY: number]
  // A lighthouse ray sweeps through the lake light.
  beacon?: boolean
  // Height above the lotus that the lake camera leans toward.
  lakeFocus?: number
}
