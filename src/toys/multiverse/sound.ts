const notes = [
  146.83, 220, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.26, 783.99,
]
export class Music {
  private ctx?: AudioContext
  private master?: GainNode
  private bed?: GainNode
  private next = 0
  private pulse = 0
  private lastStep = 0
  private noise?: AudioBuffer
  wake(volume: number) {
    try {
      if (!this.ctx) {
        const c = (this.ctx = new AudioContext())
        const master = (this.master = c.createGain())
        master.gain.value = volume * 0.48
        master.connect(c.destination)
        this.bed = c.createGain()
        this.bed.connect(master)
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
    if (!c || !this.bed || c.state !== 'running') return
    const t = c.currentTime + delay,
      osc = c.createOscillator(),
      gain = c.createGain()
    osc.type = wave
    osc.frequency.value = f
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(volume, t + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds)
    osc.connect(gain).connect(this.bed)
    osc.start(t)
    osc.stop(t + seconds + 0.03)
  }
  songbird() {
    const trill = [1174, 1450, 1773, 1297, 1380, 1834, 1620, 2110]
    trill.forEach((f, i) => this.tone(f, 0.086, 0.2, 1.45 + i * 0.104))
  }
  bell(i = 3, length = 2.9) {
    const f = notes[i % notes.length]
    for (const [k, amp] of [
      [1, 0.19],
      [2.01, 0.046],
      [2.69, 0.048],
      [4.15, 0.022],
    ])
      this.tone(f * k, amp, length / (k * 0.4 + 0.6))
  }
  rustle(f = 820, volume = 0.1, duration = 0.16) {
    const c = this.ctx
    if (!c || !this.noise || !this.bed || c.state !== 'running') return
    const src = c.createBufferSource(),
      filter = c.createBiquadFilter(),
      g = c.createGain()
    src.buffer = this.noise
    filter.type = 'bandpass'
    filter.frequency.value = f
    g.gain.value = volume
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + duration)
    src.connect(filter).connect(g).connect(this.bed)
    src.start(0, Math.random(), duration)
  }
  tick(chapter: number, walk: boolean, intro: number) {
    const c = this.ctx
    if (!c || !this.bed || c.state !== 'running') return
    const t = c.currentTime
    const quiet = (intro >= 35 && intro < 38) || (intro >= 76 && intro < 83)
    this.bed.gain.setTargetAtTime(quiet ? 0 : 1, t, 0.028)
    if (quiet) return
    if (walk && t > this.lastStep + 0.31) {
      this.rustle(320, 0.34, 0.16)
      this.rustle(1410, 0.075, 0.13)
      this.lastStep = t
    }
    if (
      t < this.next ||
      (intro >= 0 && intro < 7) ||
      (intro >= 38 && intro < 64)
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
      f * (intro > 64 ? 1.033 : 1.003),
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
