import { lastFlame, scenes, type Scene } from './story/beats.ts'
import { choices, epilogues, phase } from './story/lake.ts'
import { chapter, chapters } from './story/index.ts'
import {
  add,
  change,
  has,
  number,
  owns,
  type Choice,
  type Ending,
  type Patch,
  type Save,
  type Settings,
  type Spot,
  type WindowName,
} from './story/types.ts'
import { fresh, defaults, readSave, seenTitle, writeSave } from './save.ts'
import { filmLength, firstCut, shots } from './prologue.ts'
import { Music } from './sound.ts'
import { Watch } from './watch.ts'
import { Walker, terrain } from './walk.ts'

type Mode = 'title' | 'intro' | 'play' | 'travel' | 'end'
type Message = { line: string; speaker?: string }
type View = {
  mode: Mode
  save: Save
  settings: Settings
  load?: 'game' | 'scene' | 'live'
  returning?: boolean
  ready: boolean
  flat: boolean
  canResume: boolean
  panel?: WindowName
  selected?: Spot
  near?: string
  note?: Message
  beat?: Scene
  shot: number
  curtain?: 'roll' | 'done'
  failedSave: boolean
}

export class Run {
  private listeners = new Set<() => void>()
  view: View = {
    mode: 'title',
    save: fresh(),
    settings: defaults,
    ready: false,
    flat: false,
    canResume: false,
    shot: 0,
    failedSave: false,
  }
  area = chapter(this.view.save)
  hero = new Walker(this.area)
  music = new Music()
  watch = new Watch(0)
  t = 0
  elapsed = 0
  since = 0
  private gate = 0
  beatTime = 0
  age = 0
  private noteUntil = 0
  private lastSaved = 0
  private saved: Save | null = null
  private wasMoving = false
  private lastBell = -1
  subscribe = (notify: () => void) => {
    this.listeners.add(notify)
    return () => {
      this.listeners.delete(notify)
    }
  }
  snapshot = () => this.view
  update(v: Partial<View>) {
    this.view = { ...this.view, ...v }
    this.listeners.forEach((f) => f())
  }
  init() {
    const { settings, save } = readSave(
      matchMedia('(prefers-reduced-motion: reduce)').matches,
    )
    this.saved = save
    let flat = false
    try {
      const gl = document.createElement('canvas').getContext('webgl2')
      flat = !gl
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch {
      flat = true
    }
    this.update({
      canResume: !!save,
      settings,
      flat,
      load: 'game',
      ready: flat || settings.quality === 'map',
      returning: !!save || seenTitle(),
    })
  }
  get map() {
    return this.view.flat || this.view.settings.quality === 'map'
  }
  save() {
    if (this.view.mode === 'play' || this.view.mode === 'end') {
      this.saved = {
        ...this.view.save,
        position: this.hero.at,
        seconds: Math.round(this.elapsed),
      }
    }
    const ok = writeSave(this.view.settings, this.saved)
    if (!ok && !this.view.failedSave) this.update({ failedSave: true })
    this.lastSaved = this.t
  }
  settings(set: Partial<Settings>) {
    const settings = { ...this.view.settings, ...set }
    const illustrated = this.view.flat || settings.quality === 'map'
    if (this.view.mode === 'title' && illustrated !== this.map)
      this.update({ settings, ready: illustrated, load: 'game' })
    else this.update({ settings })
    this.music.set(settings.volume)
    this.save()
  }
  start(resume = false) {
    this.music.wake(this.view.settings.volume)
    if (!resume && this.view.canResume && this.view.panel !== 'restart') {
      this.open('restart')
      return
    }
    if (resume && this.saved) {
      this.elapsed = this.saved.seconds
      this.enter({ ...this.saved, ending: undefined })
    } else {
      this.elapsed = 0
      this.since = 0
      this.lastBell = -1
      this.music.bell(1, 6)
      this.update({
        mode: 'intro',
        shot: 0,
        save: fresh(),
        panel: undefined,
        note: undefined,
      })
    }
  }
  enter(save: Save) {
    this.since = 0
    this.age = 0
    this.gate = number(save, 'toll')
    this.watch = new Watch(save.doors.filter(Boolean).length)
    this.area = chapter(save)
    this.hero.enter(this.area, save.position)
    this.update({
      save,
      curtain: undefined,
      canResume: true,
      mode: 'play',
      beat: undefined,
      shot: 0,
      near: undefined,
      selected: undefined,
      panel: undefined,
      note: undefined,
    })
    this.save()
  }
  scene(beat: Scene) {
    this.hero.stop()
    this.beatTime = 0
    if (beat === 'twin') {
      this.music.tone(82, 0.36, 4.54, 3.67, 'sine', 0.61)
      this.music.tone(123, 0.24, 5.1, 4.9, 'sine', 1.23)
    }
    if (beat === 'bird') this.music.songbird()
    this.update({
      beat,
      shot: 0,
      panel: undefined,
      selected: undefined,
      note: undefined,
    })
  }
  skip() {
    if (this.view.beat) {
      this.update({ beat: undefined, shot: 0 })
      return
    }
    if (this.view.mode === 'end') {
      const credits = !!this.view.curtain
      const ending = this.view.save.ending!
      this.since = epilogues[ending].time + (credits ? 6 : 0)
      this.update({
        curtain: credits ? 'done' : 'roll',
        shot: ending === 'watch' ? 7 : phase(ending, this.since),
      })
      return
    }
    if (this.view.mode === 'intro') this.enter(fresh())
    else if (this.view.mode === 'travel') {
      if (!this.saved) return
      const arrival = this.saved
      this.enter(arrival)
      if (arrival.chapter === 10) this.scene('return')
      this.music.bell((arrival.chapter + 3) % 9)
    }
  }
  cross(leaveOpen = true) {
    const s = this.view.save
    if (this.view.mode !== 'play' || !chapters[s.chapter + 1]) return
    const doors = s.chapter === 0 ? s.doors : [...s.doors, leaveOpen]
    const arrival = {
      ...s,
      doors,
      chapter: s.chapter + 1,
      seconds: Math.round(this.elapsed),
    }
    arrival.position = chapter(arrival).start
    this.saved = arrival
    this.since = 0
    this.hero.stop()
    this.music.rustle(900, 0.5, 0.95)
    this.music.bell(leaveOpen ? 5 : 1, 4)
    this.update({
      mode: 'travel',
      save: { ...s, doors },
      panel: undefined,
      note: undefined,
      selected: undefined,
    })
    this.save()
  }
  end(ending: Ending) {
    if (!choices(this.view.save)[ending]) return
    this.since = 0
    this.lastBell = -1
    this.music.bell(ending === 'turns' ? 5 : 1, 6)
    this.update({
      mode: 'end',
      save: { ...this.view.save, ending },
      shot: 0,
      curtain: undefined,
      selected: undefined,
      panel: undefined,
      note: undefined,
    })
    this.save()
  }
  title() {
    this.save()
    this.hero.stop()
    this.since = 0
    const s = fresh()
    this.area = chapter(s)
    this.update({
      mode: 'title',
      returning: true,
      curtain: undefined,
      shot: 0,
      panel: undefined,
      note: undefined,
      save: s,
      canResume: !!this.saved,
    })
  }
  get resume() {
    return this.saved
  }
  apply(p: Patch) {
    const save = change(this.view.save, p)
    this.area = chapter(save)
    this.hero.ground = terrain(this.area)
    if (
      this.hero.toward &&
      !this.area.spots.some((o) => o.id === this.hero.toward?.id && !o.hidden)
    )
      this.hero.stop()
    this.update({ save })
    this.save()
  }
  notice(line: string, speaker?: string) {
    this.noteUntil = this.t + Math.max(3.6, line.length * 0.058)
    this.update({ note: { line, speaker } })
  }
  open(panel: WindowName) {
    this.hero.stop()
    this.music.rustle()
    this.update({ panel, note: undefined })
  }
  defend(lane: number) {
    if (lane === 3) {
      if (this.watch.hide()) this.music.rustle(256, 0.7, 0.72)
    } else if (this.watch.lightLane(lane)) this.music.bell(4 + lane, 0.94)
  }
  retry() {
    this.watch = new Watch(this.view.save.doors.filter(Boolean).length)
    this.update({})
  }
  close() {
    if (this.view.panel === 'encounter' && this.watch.mode === 'running')
      this.watch.toggle()
    this.update({ panel: undefined, selected: undefined })
  }
  seek(id: string) {
    const spot = this.area.spots.find((v) => v.id === id)
    if (!spot || this.view.mode !== 'play') return
    this.close()
    this.music.tone(370, 0.036, 0.42)
    this.hero.go(spot.at, spot)
  }
  inspect(spot: Spot) {
    this.hero.stop()
    const s = this.view.save
    const save = { ...s, flags: add(s.flags, 'seen-' + spot.id) }
    this.music.rustle(1300, 0.11)
    this.update({ panel: 'inspect', selected: spot, note: undefined, save })
    this.save()
  }
  act(choice: Choice) {
    this.apply(choice)
    if (typeof choice.work?.toll === 'number')
      this.gate = this.age + choice.work.toll
    if ((choice.take || choice.flag) && choice.beat !== 'twin')
      this.music.bell(choice.take ? 6 : 4, 1.45)
    if (choice.cross) {
      this.cross()
      return
    }
    if (choice.beat) return this.scene(choice.beat)
    if (choice.open) this.open(choice.open)
    else this.close()
    if (choice.line) this.notice(choice.line, choice.speaker)
  }
  light(on: boolean) {
    const s = this.view.save
    if (!owns(s, 'Paper lantern'))
      return this.notice('Find the paper lantern on the stone.')
    if (!has(s, 'wick')) return this.seek('fire')
    if (!on && has(s, 'swept') && !has(s, 'spent')) {
      this.act({ label: '', flag: 'spent', flame: false, beat: 'twin' })
      return
    }
    if (has(s, 'spent'))
      return this.notice('The flame is spent. The panes still shine.')
    if (!has(s, 'joined')) return this.seek('moon')
    this.apply({ flame: on })
    if (on) this.music.bell(5, 1)
    else this.music.rustle(314, 0.43, 0.6)
    const clue = this.area.spots.find((o) => o.id.startsWith('print-'))
    this.notice(
      on
        ? 'Light reaches as far as your hand can carry it.'
        : clue
          ? 'See the blue footprints? Follow them.'
          : 'In the dark another pair of feet keeps pace.',
      on ? 'Old Wick' : 'Pip',
    )
  }
  tick(dt: number) {
    const { mode, panel, save, settings, note } = this.view
    this.t += dt
    if (panel === 'encounter') {
      const { lives, time } = this.watch
      this.watch.step(dt)
      if (lives > this.watch.lives) this.music.tone(76, 0.24, 0.96)
      if (time < this.watch.time && this.watch.mode === 'safe')
        this.music.bell(8, 5)
    }
    if (note && this.t > this.noteUntil) this.update({ note: undefined })
    if (this.view.curtain === 'done') return
    if (mode !== 'title' && mode !== 'end') this.elapsed += dt
    if (!panel) this.since += dt
    this.music.tick(
      save.chapter,
      this.hero.walking ? this.hero.stride : undefined,
      mode === 'intro' || save.ending === 'watch' ? this.since : -1,
      this.view.beat === 'twin' && this.view.shot === 2,
    )
    if (mode === 'end' && save.ending) {
      const ending = save.ending
      const length = epilogues[ending].time
      if (this.since >= length) {
        if (!this.view.curtain || this.since >= length + 6) this.skip()
        return
      }
      if (ending !== 'watch') {
        const shot = phase(ending, this.since)
        if (shot !== this.view.shot) {
          this.update({ shot })
          if (ending === 'turns' && shot === 7) this.music.songbird()
          if (ending === 'turns' && shot === 5)
            this.music.rustle(670, 0.62, 0.74)
        }
        const i = Math.floor((this.since - 24.9) / 0.91)
        if (ending === 'turns' && i >= 0 && i < 9 && i !== this.lastBell) {
          this.lastBell = i
          if (save.doors[i]) this.music.bell(i, 3.71)
        }
        return
      }
    }
    if (mode === 'intro' || mode === 'end') {
      if (
        mode === 'end' &&
        this.since - dt < firstCut &&
        this.since >= firstCut
      )
        this.music.rustle(1170, 0.28, 1.53, 0.46)
      const shot = shots.filter(([a]) => this.since >= a).length - 1
      if (shot !== this.view.shot) {
        this.update({ shot })
        if (shot === 5)
          for (const t of [0, 0.14, 0.43]) this.music.tone(637, 0.11, 0.32, t)
      }
      if (shot === 4) {
        const i = Math.floor((this.since - 39) / 1.36)
        if (i >= 0 && i < 9 && this.lastBell !== i) {
          this.lastBell = i
          this.music.bell(8 - i, 0.56)
        }
      }
      if (this.since >= filmLength) this.skip()
    } else if (
      mode === 'travel' &&
      this.since >= (settings.reduced ? 0.7 : 4.1)
    )
      this.skip()
    else if (mode === 'play' && !panel) {
      const beat = this.view.beat
      if (beat) {
        const before = this.beatTime
        this.beatTime += dt
        if (beat === 'twin') {
          const { snuff, dark, tracks } = lastFlame
          if (before < snuff && this.beatTime >= snuff)
            this.music.rustle(462, 0.56, 0.51)
          const shot =
            this.beatTime < snuff
              ? 0
              : this.beatTime < dark
                ? 1
                : this.beatTime < tracks
                  ? 2
                  : 3
          if (shot !== this.view.shot) this.update({ shot })
        }
        if (beat === 'hire' && before < 0.79 && this.beatTime >= 0.79) {
          this.music.rustle(389, 0.62, 0.281)
          this.music.tone(92, 0.298, 0.32)
          this.music.bell(6, 1.25)
        }
        if (beat === 'meet') {
          if (before < 2.11 && this.beatTime >= 2.11)
            this.music.rustle(778, 0.248, 0.36)
          if (before < 4.45 && this.beatTime >= 4.45) this.music.bell(6, 2.13)
        }
        if (beat === 'kick' && before < 2.6 && this.beatTime >= 2.6)
          this.music.bell(8, 4)
        if (this.beatTime >= scenes[beat].length) this.skip()
        return
      }
      this.age += dt
      if (save.chapter === 3 && number(save, 'toll') > 0) {
        const toll = Math.max(0, Math.ceil(this.gate - this.age))
        if (toll !== number(save, 'toll')) {
          this.apply({ work: { toll } })
          this.music.tone(toll ? 340 : 110, 0.071, 0.146)
          if (!toll)
            this.notice('The bar fell. Your gold rolled back to the mint.')
        }
      }
      const target = this.hero.step(
        Math.min(dt, 0.067),
        this.area,
        has(save, 'samuel'),
      )
      if (target) this.inspect(target)
      if (this.hero.near?.id !== this.view.near)
        this.update({ near: this.hero.near?.id })
      if (
        this.t - this.lastSaved > 12 ||
        (this.wasMoving && !this.hero.walking)
      )
        this.save()
      this.wasMoving = this.hero.walking
    }
  }
}
