import path from 'node:path'
import { picture, proof } from './director/picture.mjs'
const [op, dir, edit, ...points] = process.argv.slice(2)
if (!dir || !['main', 'x'].includes(edit))
  throw Error(
    'Usage: node scripts/finish-multiverse.mjs picture|proof OUTPUT main|x [frames…]',
  )
const root = path.resolve(dir)
if (op === 'picture') await picture(root, edit)
else if (op === 'proof') await proof(root, edit, points.map(Number))
else throw Error('Unknown operation ' + op)
