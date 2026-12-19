import { openAudioOutput } from '../../components/audio-output'

// Two breaths, each made of slightly irregular throat pulses and filtered air.
function rumble(context: AudioContext) {
  const rate = context.sampleRate
  const clip = context.createBuffer(1, Math.round(rate * 2.1), rate)
  const samples = clip.getChannelData(0)
  let air = 0
  let phase = 0
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate
    const breath = Math.sin(3.12 * t + 0.08)
    const envelope =
      Math.min(1, t * 7, (2.1 - t) * 2.4) * (0.28 + 0.72 * Math.abs(breath))
    phase +=
      (Math.PI * 2 * (25 + 1.6 * breath + 0.58 * Math.sin(17 * t))) / rate
    const pulse = (0.5 + 0.5 * Math.cos(phase)) ** 4
    air += 0.087 * (Math.random() * 2 - 1 - air)
    const hum =
      Math.sin(phase * 4) +
      0.36 * Math.sin(phase * 7) +
      0.18 * Math.sin(phase * 10)
    samples[i] = envelope * (0.22 + 0.78 * pulse) * (0.073 * hum + 0.22 * air)
  }
  return clip
}

export function catVoice() {
  let output: Promise<AudioContext> | undefined
  let playing: AudioBufferSourceNode | undefined
  let clip: AudioBuffer | undefined
  let busy = false
  let closed = false
  function stop() {
    playing?.stop()
    playing = undefined
  }
  return {
    async purr() {
      if (busy || playing || closed) return
      busy = true
      try {
        const context = await (output ??= openAudioOutput())
        await context.resume()
        if (closed) return
        if (document.hidden) {
          await context.suspend()
          return
        }
        const sound = context.createBufferSource()
        sound.buffer = clip ??= rumble(context)
        sound.connect(context.destination)
        sound.onended = () => {
          sound.disconnect()
          if (playing === sound) playing = undefined
          if (!closed && !playing) void context.suspend().catch(() => {})
        }
        sound.start()
        playing = sound
      } catch {
        // Audio can be unavailable even after a tap.
      } finally {
        busy = false
      }
    },
    stop,
    close() {
      closed = true
      stop()
      void output?.then((context) => context.close()).catch(() => {})
    },
  }
}
