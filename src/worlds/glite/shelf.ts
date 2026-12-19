import { sand } from './dunes'
import { dressFriends } from './friends'
import { details, still } from '../../three/clay/sculpture'
import { pullCord, strawberry } from './patisserie'
import { shortcake } from '../../cameos/shortcake/shortcake'

export const shelf = [
  () => still(sand),
  () => details(dressFriends),
  () => still(shortcake),
  () => still(strawberry),
  () => still(pullCord),
]
