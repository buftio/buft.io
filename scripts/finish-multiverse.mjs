import { stills } from './director/stills.mjs'
import { master } from './director/master.mjs'
import { music } from './director/score.mjs'
import { titleRange } from './director/splice.mjs'
import path from 'node:path'
import { prepare } from './director/orchestra.mjs'
import { picture, proof } from './director/picture.mjs'
const [op, dir, edit, ...points] = process.argv.slice(2)
if (!dir || (op !== 'prepare' && !['main', 'x'].includes(edit)))
  throw Error(
    'Usage: node scripts/finish-multiverse.mjs prepare|picture|proof|score|master|retitle|stills OUTPUT main|x [frames… or reference.mp4]',
  )
const root = path.resolve(dir)
if (op === 'prepare') await prepare(root)
else if (op === 'stills') await stills(root, edit)
else if (op === 'master' && !points.length) await master(root, edit)
else if (op === 'retitle') {
  if (edit !== 'main' || points.length !== 1)
    throw Error('Retitling requires the previous landscape master')
  const original = path.resolve(points[0])
  if (original === path.join(root, 'main.mp4'))
    throw Error('Keep the previous master in a separate folder')
  const range = titleRange(original)
  await picture(root, edit, range)
  await master(root, edit, { original, range })
} else if (op === 'score') await music(root, edit)
else if (op === 'picture') await picture(root, edit)
else if (op === 'proof') await proof(root, edit, points.map(Number))
else throw Error('Unknown operation ' + op)
