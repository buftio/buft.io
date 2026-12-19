import { still } from '../../three/clay/sculpture'
import { shortcake } from '../glite/patisserie'
import { football, shoe } from '../../components/paths/kickabout'
import { stall, strawberries, tutor } from './cake-cart'
import { shuttle, skein, spinner } from './spinner'

export const shelf = [
  shuttle,
  spinner,
  skein,
  stall,
  shortcake,
  tutor,
  strawberries,
  football,
  shoe,
].map((build) => () => still(build))
