import type { ProjectId } from '../lib/projects.ts'
import type { Tuning } from './tuning.ts'
import { travel as akts } from '../worlds/akts/travel.ts'
import { travel as epam } from '../worlds/epam/travel.ts'
import { travel as glite } from '../worlds/glite/travel.ts'
import { travel as kontur } from '../worlds/kontur/travel.ts'
import { travel as lumiprobe } from '../worlds/lumiprobe/travel.ts'
import { travel as marketdata } from '../worlds/marketdata/travel.ts'
import { travel as quantori } from '../worlds/quantori/travel.ts'
import { travel as sperasoft } from '../worlds/sperasoft/travel.ts'
import { travel as yandex } from '../worlds/yandex/travel.ts'

export const tuning: Record<ProjectId, Tuning> = {
  glite,
  quantori,
  yandex,
  akts,
  marketdata,
  epam,
  sperasoft,
  kontur,
  lumiprobe,
}
