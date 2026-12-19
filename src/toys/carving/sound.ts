import { openAudioOutput } from '../../components/audio-output'
import type { Tool } from './block'

export function workshopSounds() {
  let audio: AudioContext | undefined
  let grit: AudioBuffer | undefined
  let closed = false,
    opening = false
  async function toggle() {
    if (closed || opening) return false
    if (audio) {
      const current = audio
      audio = undefined
      await current.close().catch(() => {})
      return false
    }
    opening = true
    try {
      const ctx = await openAudioOutput()
      if (closed) {
        void ctx.close()
        return false
      }
      audio = ctx
      await ctx.resume()
      if (closed || ctx !== audio) return false
      grit = ctx.createBuffer(
        1,
        Math.round(ctx.sampleRate * 0.165),
        ctx.sampleRate,
      )
      const crack = grit.getChannelData(0)
      let smooth = 0
      for (let i = 0; i < crack.length; i++) {
        const n = Math.random() * 2 - 1
        smooth += 0.48 * (n - smooth)
        const t = i / ctx.sampleRate
        crack[i] =
          (0.7 * smooth + 0.3 * n) *
          (Math.exp(-t * 170) + 0.22 * Math.exp(-t * 22))
      }
      return true
    } catch {
      if (audio) void audio.close().catch(() => {})
      audio = undefined
      return false
    } finally {
      opening = false
    }
  }
  function tap(tool: Tool, hard = true) {
    if (!audio || !grit || document.hidden || audio.state !== 'running') return
    const at = audio.currentTime
    const rate =
      (tool === 'chisel' ? 1.14 : 0.87) * (0.91 + Math.random() * 0.16)
    const click = audio.createBufferSource(),
      level = audio.createGain()
    level.gain.value = hard ? 0.31 : 0.16
    click.playbackRate.value = rate
    click.buffer = grit
    click.connect(level).connect(audio.destination)
    click.start()
    for (const hz of [357, 1317, 2442]) {
      const tone = audio.createOscillator(),
        gain = audio.createGain()
      tone.frequency.value = hz * rate * (hard ? 1 : 0.58)
      gain.gain.setValueAtTime(hz > 800 ? 0.012 : 0.055, at)
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        at + (hz > 800 ? 0.126 : 0.064),
      )
      tone.connect(gain).connect(audio.destination)
      tone.start()
      tone.stop(at + 0.137)
    }
  }
  return {
    toggle,
    tap,
    visible(show: boolean) {
      if (audio) void (show ? audio.resume() : audio.suspend()).catch(() => {})
    },
    close() {
      closed = true
      if (audio) void audio.close().catch(() => {})
    },
  }
}
