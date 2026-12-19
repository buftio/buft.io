import { sand } from './dunes'
import { dressFriends } from './friends'
import { details, still } from '../../three/clay/sculpture'
import { pullCord, shortcake, strawberry } from './patisserie'

export const shelf = [
  () => still(sand),
  () => details(dressFriends),
  () => still(shortcake),
  () => still(strawberry),
  () => still(pullCord),
]
