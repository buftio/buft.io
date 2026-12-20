export const notes = [
  146.83, 220, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.26, 783.99,
]
export const wrongRatio = 1.033
export const trill = [1174, 1450, 1773, 1297, 1380, 1834, 1620, 2110]
export const rustleFilter = { type: 'bandpass', q: 1, floor: 0.0001 } as const
export function bellPartials(f: number, length: number) {
  return [
    [1, 0.19],
    [2.01, 0.046],
    [2.69, 0.048],
    [4.15, 0.022],
  ].map(([ratio, amp]) => ({
    pitch: f * ratio,
    amp,
    seconds: length / (ratio * 0.4 + 0.6),
  }))
}
export class Music {
  private ctx?: AudioContext
  private master?: GainNode
  private bed?: GainNode
  private room?: GainNode
  private next = 0
  private pulse = 0
  private lastStep = -1
  private hush = false
  private airAt = 0
  private emberAt = 0
  private breath = false
  private scene = -1
  private noise?: AudioBuffer
  wake(volume: number) {
    try {
      if (!this.ctx) {
        const c = (this.ctx = new AudioContext())
        const master = (this.master = c.createGain())
        master.gain.value = volume * 0.48
        const guard = c.createDynamicsCompressor()
        guard.threshold.value = -7
        guard.knee.value = 5
        guard.ratio.value = 8
        master.connect(guard).connect(c.destination)
        const room = (this.room = c.createGain())
        room.connect(master)
        this.bed = c.createGain()
        this.bed.connect(room)
        const echo = c.createDelay(0.5)
        const decay = c.createGain()
        echo.delayTime.value = 0.287
        decay.gain.value = 0.135
        this.bed.connect(echo).connect(decay).connect(room)
        decay.connect(echo)
        const noise = (this.noise = c.createBuffer(
          1,
          c.sampleRate * 2,
          c.sampleRate,
        ))
        const data = noise.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
        const breeze = c.createBufferSource()
        breeze.buffer = noise
        breeze.loop = true
        const filter = c.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = 385
        const air = c.createGain()
        air.gain.value = 0.075
        breeze.connect(filter).connect(air).connect(this.bed)
        breeze.start()
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {})
    } catch {}
  }
  set(volume: number) {
    if (this.master && this.ctx)
      this.master.gain.setTargetAtTime(
        volume * 0.48,
        this.ctx.currentTime,
        0.08,
      )
  }
  tone(
    f: number,
    volume: number,
    seconds: number,
    delay = 0,
    wave: OscillatorType = 'sine',
    attack = 0.008,
  ) {
    const c = this.ctx
    if (!c || !this.bed || c.state === 'closed') return
    const t = c.currentTime + delay,
      osc = c.createOscillator(),
      gain = c.createGain()
    osc.type = wave
    osc.frequency.value = f
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(Math.min(0.52, volume), t + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds)
    osc.connect(gain).connect(this.bed)
    osc.start(t)
    osc.stop(t + seconds + 0.03)
  }
  songbird() {
    trill.forEach((f, i) => this.tone(f, 0.086, 0.2, 1.45 + i * 0.104))
  }
  bell(i = 3, length = 2.9) {
    const f = notes[i % notes.length]
    for (const { pitch, amp, seconds } of bellPartials(f, length))
      this.tone(pitch, amp, seconds)
  }
  rustle(f = 820, volume = 0.1, duration = 0.16, attack = 0, pan = 0) {
    const c = this.ctx
    if (!c || !this.noise || !this.bed || c.state !== 'running') return
    const src = c.createBufferSource(),
      filter = c.createBiquadFilter(),
      g = c.createGain()
    src.buffer = this.noise
    filter.type = rustleFilter.type
    filter.Q.value = rustleFilter.q
    filter.frequency.value = f
    g.gain.setValueAtTime(attack ? rustleFilter.floor : volume, c.currentTime)
    if (attack) g.gain.linearRampToValueAtTime(volume, c.currentTime + attack)
    g.gain.exponentialRampToValueAtTime(
      rustleFilter.floor,
      c.currentTime + duration,
    )
    const panner = c.createStereoPanner()
    panner.pan.value = pan
    src.loop = true
    src.connect(filter).connect(g).connect(panner).connect(this.bed)
    src.start(0, Math.random(), duration)
  }
  private landscape(chapter: number, t: number, film: number) {
    const lake = chapter === 0 || chapter === 10
    const fire = film < 0 ? lake : (film >= 18 && film < 32) || film >= 83
    if (fire && t > this.emberAt) {
      this.rustle(
        1300 + Math.random() * 2300,
        0.047 + Math.random() * 0.09,
        0.07 + Math.random() * 0.11,
        0,
        -0.37 + Math.random() * 0.22,
      )
      this.emberAt = t + 0.133 + Math.random() * 0.71
    }
    if (film >= 27 && film < 30 && !this.breath) {
      this.rustle(755, 0.126, 2.4, 0.78, 0.21)
      this.breath = true
    }
    if (film < 27) this.breath = false
    if (chapter !== this.scene) {
      this.airAt = t + 0.47
      this.scene = chapter
    }
    if (t < this.airAt) return
    if (film >= 0 && (film < 7 || (film >= 34 && film < 52) || film >= 76))
      return
    this.airAt = t + 5 + Math.random() * 5.2
    const pan = Math.random() * 1.25 - 0.625
    if (lake || chapter === 4) {
      this.rustle(510, 0.117, 3.81, 1.36, pan)
      if (chapter === 4) {
        this.tone(98, 0.132, 4.66, 0, 'triangle', 0.781)
        this.tone(149, 0.082, 3.86, 0.132, 'sine', 0.611)
      }
    } else if (chapter === 1 || chapter === 2) {
      this.rustle(chapter === 1 ? 831 : 273, 0.094, 3.67, 1.23, pan)
    } else if (chapter === 3 || chapter === 9) {
      this.rustle(390, 0.14, 0.35, 0, pan)
      this.tone(chapter === 3 ? 277 : 131, 0.04, 0.27, 0.19, 'triangle')
    } else if (chapter === 5) this.rustle(1333, 0.08, 0.58, 0.115, pan)
    else if (chapter === 6 || chapter === 8) {
      this.tone(63, 0.118, 0.44, 0, 'sine', 0.045)
      this.tone(73, 0.063, 0.33, 0.226, 'sine', 0.03)
    } else if (chapter === 7) {
      this.tone(1174, 0.036, 1.92)
      this.tone(1763, 0.023, 2.27, 0.241)
    }
  }
  tick(
    chapter: number,
    stride: number | undefined,
    intro: number,
    silent = false,
  ) {
    const c = this.ctx
    if (!c || !this.bed || c.state !== 'running') return
    const t = c.currentTime
    const quiet =
      silent || (intro >= 35 && intro < 38) || (intro >= 76 && intro < 83)
    if (quiet !== this.hush) {
      this.hush = quiet
      this.room?.gain.setTargetAtTime(quiet ? 0 : 1, t, 0.017)
    }
    if (quiet) return
    this.landscape(chapter, t, intro)
    const step = stride === undefined ? -1 : Math.floor(stride / Math.PI)
    if (step >= 0 && step !== this.lastStep) {
      const side = step % 2 ? -1 : 1
      this.rustle(295 + side * 27, 0.29, 0.14, 0.006, side * 0.12)
      this.rustle(1490 + side * 91, 0.062, 0.11, 0.017, side * 0.14)
      this.tone(94 + side * 6, 0.043, 0.094, 0, 'sine', 0.012)
    }
    this.lastStep = step
    if (
      t < this.next ||
      (intro >= 0 && intro < 7) ||
      (intro >= 38 && intro < 64) ||
      intro >= 76
    )
      return
    const melody = [0, 2, 1, 4, 3, 1, 2, 5, 4, 3, 2, 1]
    const d = melody[(this.pulse + chapter) % melody.length]
    const key = [1, 1.125, 4 / 3, 0.89, 0.75, 1.12, 0.84, 1.5, 0.75, 1.125, 1][
      chapter
    ]
    const f = notes[d] * key
    if (this.pulse % 3 === 0) {
      this.tone((notes[0] * key) / 2, 0.084, 8, 0, 'triangle', 1.5)
      this.tone(notes[1] * key * 0.501, 0.065, 6, 0.15, 'sine', 1.2)
    }
    this.tone(f, 0.072, 5.3, 0, 'sine', 0.58)
    this.tone(
      f * (intro > 64 ? wrongRatio : 1.003),
      0.035,
      3.7,
      0.12,
      'triangle',
      0.71,
    )
    if (this.pulse % 3 === 1) this.tone(f * 2, 0.035, 2, 0.68)
    this.next = t + (this.pulse++ % 4 === 1 ? 1.36 : 2.72)
  }
  pause(hidden: boolean) {
    if (hidden) void this.ctx?.suspend().catch(() => {})
    else void this.ctx?.resume().catch(() => {})
  }
  close() {
    void this.ctx?.close().catch(() => {})
    this.ctx = undefined
  }
}
