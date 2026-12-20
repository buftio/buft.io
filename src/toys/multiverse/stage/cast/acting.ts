import { Vector3 } from 'three'
import type { Run } from '../../run'
import { has, number, panes } from '../../story/types'
import { ease } from '../craft'

export const touch = 0.56
export class Acting {
  private previous: Run['view']
  private response = -Infinity
  private gesture = -Infinity
  private pleased = false
  lamp = new Vector3()
  lift = 0
  nod = 0
  win = 0
  miss = 0
  spark = Infinity
  constructor(run: Run) {
    this.previous = run.view
  }
  private cue(run: Run) {
    const before = this.previous
    const { save, panel, beat, settings, note } = run.view
    this.previous = run.view
    const old = before.save
    if (
      beat ||
      before.mode !== 'play' ||
      run.view.mode !== 'play' ||
      settings.reduced ||
      old.chapter !== save.chapter
    ) {
      this.gesture = this.response = -Infinity
      return
    }
    if (old === save) return
    const found = panes(save) > panes(old)
    const fixed = number(save, 'repaired') > number(old, 'repaired')
    const dropped = number(old, 'toll') > 0 && !number(save, 'toll')
    const cost = !has(old, 'pig') && has(save, 'pig')
    const repeat =
      save.chapter === 4 &&
      has(save, 'sync') &&
      before.selected &&
      ['rail', 'wire', 'ship'].includes(before.selected.id) &&
      note &&
      !fixed
    const answer =
      found ||
      fixed ||
      repeat ||
      dropped ||
      cost ||
      has(save, 'print') !== has(old, 'print') ||
      has(save, 'wave') !== has(old, 'wave')
    if (answer) {
      this.response = run.t
      this.pleased = !dropped && !repeat && !cost
    }
    if (old.flame !== save.flame && has(old, 'joined') && !panel) {
      this.gesture = run.t
      return 'lamp'
    }
    if (answer) return 'reaction'
  }
  step(run: Run) {
    const cue = this.cue(run)
    const elapsed = run.t - this.response
    this.nod = ease(elapsed, 0, 0.19) - ease(elapsed, 0.24, 0.54)
    const answer = ease(elapsed, 0.12, 0.38) - ease(elapsed, 0.61, 1.3)
    this.win = this.pleased ? answer : 0
    this.miss = this.pleased ? 0 : answer
    const before = this.spark
    this.spark = run.t - this.gesture
    if (before < touch && this.spark >= touch && this.spark < 1) {
      if (run.view.save.flame) run.music.tone(880, 0.079, 0.71)
      else run.music.rustle(440, 0.24, 0.28, 0.03)
    }
    this.lift = ease(this.spark, 0, 0.47) - ease(this.spark, 0.84, 1.42)
    return cue
  }
}
