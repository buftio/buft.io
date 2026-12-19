import { openAudioOutput } from '../../components/audio-output'

export function shrineSound() {
  let audio: AudioContext | undefined
  let sample: AudioBuffer | undefined
  let waiting = false
  let closed = false
  let next = 0
  function note(
    hz: number,
    end: number,
    volume: number,
    decay: number,
    delay = 0,
  ) {
    if (!audio || audio.state !== 'running' || document.hidden) return
    const t = audio.currentTime + delay
    const tone = audio.createOscillator(),
      level = audio.createGain()
    tone.frequency.setValueAtTime(hz, t)
    tone.frequency.exponentialRampToValueAtTime(end, t + decay)
    level.gain.setValueAtTime(0, t)
    level.gain.linearRampToValueAtTime(volume, t + 0.008)
    level.gain.exponentialRampToValueAtTime(0.0001, t + decay)
    tone.connect(level).connect(audio.destination)
    tone.start(t)
    tone.stop(t + decay + 0.01)
  }
  function bell(index: number) {
    const hz = [587.3, 440, 740, 659.26][index]
    note(hz, hz * 0.997, 0.052, 1.36)
    note(hz * 2.009, hz * 2.005, 0.007, 0.74)
    note(hz * 1.501, hz * 1.502, 0.018, 0.98, 0.084)
  }
  function scratch(wet: boolean) {
    if (
      !audio ||
      !sample ||
      audio.state !== 'running' ||
      document.hidden ||
      audio.currentTime < next
    )
      return
    const t = audio.currentTime
    next = t + 0.091
    if (wet) {
      const f = 580 + Math.random() * 230
      note(f, f * 1.61, 0.015, 0.094)
      return
    }
    const tap = audio.createBufferSource()
    tap.buffer = sample
    tap.playbackRate.value = 0.89 + Math.random() * 0.32
    tap.connect(audio.destination)
    tap.start()
    note(548, 424, 0.013, 0.069)
  }
  async function toggle() {
    if (waiting || closed) return false
    if (audio) {
      const current = audio
      audio = undefined
      await current.close().catch(() => {})
      return false
    }
    waiting = true
    try {
      const ctx = await openAudioOutput()
      if (closed) {
        void ctx.close()
        return false
      }
      audio = ctx
      await ctx.resume()
      if (closed || ctx !== audio) return false
      const clip = ctx.createBuffer(
        1,
        Math.round(ctx.sampleRate * 0.127),
        ctx.sampleRate,
      )
      const data = clip.getChannelData(0)
      let smooth = 0
      for (let i = 0; i < data.length; i++) {
        const t = i / ctx.sampleRate
        const noise = 2 * Math.random() - 1
        smooth += 0.36 * (noise - smooth)
        data[i] = (noise * 0.27 + smooth * 0.73) * 0.059 * Math.exp(-t * 44)
      }
      sample = clip
      next = 0
      bell(3)
      return true
    } catch {
      if (audio) void audio.close().catch(() => {})
      audio = undefined
      return false
    } finally {
      waiting = false
    }
  }
  return {
    toggle,
    scratch,
    bell,
    chirp() {
      note(1345, 2360, 0.018, 0.095)
      note(1700, 1085, 0.016, 0.129, 0.116)
    },
    visible(show: boolean) {
      if (!audio) return
      void (show ? audio.resume() : audio.suspend()).catch(() => {})
    },
    close() {
      closed = true
      if (audio) void audio.close().catch(() => {})
    },
  }
}
