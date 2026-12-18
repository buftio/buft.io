import { protein } from './models/specimen'
import { molecules } from './projection'

export const shelf = [
  protein,
  ...molecules.map((molecule) => () => molecule.geometry),
]
