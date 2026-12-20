import { stills } from './director/stills.mjs'
import { master } from './director/master.mjs'
import { music } from './director/score.mjs'
import path from 'node:path'
import { prepare } from './director/orchestra.mjs'
import { picture, proof } from './director/picture.mjs'
const [op, dir, edit, ...points] = process.argv.slice(2)
if (!dir || (op !== 'prepare' && !['main', 'x'].includes(edit)))
  throw Error(
    'Usage: node scripts/finish-multiverse.mjs prepare|picture|proof|score|master|stills OUTPUT main|x [frames…]',
  )
const root = path.resolve(dir)
if (op === 'prepare') await prepare(root)
else if (op === 'stills') await stills(root, edit)
else if (op === 'master') await master(root, edit, points[0])
else if (op === 'score') await music(root, edit)
else if (op === 'picture') await picture(root, edit)
else if (op === 'proof') await proof(root, edit, points.map(Number))
else throw Error('Unknown operation ' + op)
