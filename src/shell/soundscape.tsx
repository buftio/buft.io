import { useCallback, useEffect, useRef } from 'react'

import { openAudioOutput } from '../kit/audio/output'

function valleySound(audio: AudioContext) {
  const master = audio.createGain()
  master.gain.value = 0
  master.connect(audio.destination)
  const buffer = audio.createBuffer(1, audio.sampleRate * 5, audio.sampleRate)
  const wave = buffer.getChannelData(0)
  for (let i = 0; i < wave.length; i++) wave[i] = Math.random() * 2 - 1
  const breeze = audio.createBufferSource()
  breeze.loop = true
  breeze.buffer = buffer
  const filter = audio.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 370
  breeze.connect(filter).connect(master)
  breeze.start()
  const tide = audio.createOscillator()
  tide.frequency.value = 0.083
  const depth = audio.createGain()
  depth.gain.value = 140
  tide.connect(depth).connect(filter.frequency)
  tide.start()
  const notes = [293.66, 440, 587.33, 659.26, 880, 739.99]
  function chime(index: number) {
    const now = audio.currentTime
    for (const overtone of [1, 2.003, 3.98]) {
      const tone = audio.createOscillator()
      const level = audio.createGain()
      tone.frequency.value = notes[index % notes.length] * overtone
      level.gain.setValueAtTime(0, now)
      level.gain.linearRampToValueAtTime(
        0.16 / (overtone * overtone),
        now + 0.07,
      )
      level.gain.exponentialRampToValueAtTime(0.0001, now + 6 / overtone)
      tone.connect(level).connect(master)
      tone.start()
      tone.stop(now + 6)
    }
  }
  let timer: number | undefined
  function play() {
    chime(Math.floor(Math.random() * notes.length))
    timer = window.setTimeout(play, 4800 + Math.random() * 5500)
  }
  let fade: number | undefined
  function setAudible(on: boolean) {
    window.clearTimeout(fade)
    window.clearTimeout(timer)
    if (on) {
      void audio.resume()
      play()
    } else fade = window.setTimeout(() => void audio.suspend(), 700)
    master.gain.setTargetAtTime(on ? 0.23 : 0, audio.currentTime, 0.12)
  }
  return {
    setAudible,
    chime,
    stop() {
      window.clearTimeout(timer)
      window.clearTimeout(fade)
      void audio.close()
    },
  }
}

export function Soundscape({
  active,
  paused,
  enabled,
  toggle,
}: {
  active: number
  paused: boolean
  enabled: boolean
  toggle: (on: boolean) => void
}) {
  const sound = useRef<Promise<ReturnType<typeof valleySound> | null> | null>(
    null,
  )
  const open = useCallback(() => {
    sound.current ??= openAudioOutput()
      .then(valleySound)
      .catch(() => {
        sound.current = null
        toggle(false)
        return null
      })
  }, [toggle])
  useEffect(() => {
    let live = true
    if (enabled) open()
    const update = () => {
      void sound.current?.then((s) => {
        if (live) s?.setAudible(enabled && !paused && !document.hidden)
      })
    }
    update()
    document.addEventListener('visibilitychange', update)
    return () => {
      live = false
      document.removeEventListener('visibilitychange', update)
    }
  }, [paused, enabled, open])
  useEffect(() => {
    let live = true
    if (active >= 0 && enabled && !paused)
      void sound.current?.then((s) => {
        if (live && !document.hidden) s?.chime(active)
      })
    return () => {
      live = false
    }
  }, [active, enabled, paused])
  useEffect(
    () => () => {
      void sound.current?.then((s) => s?.stop())
      sound.current = null
    },
    [],
  )
  return (
    <button
      className="ambience"
      aria-label="Ambient sound"
      title={enabled ? 'Mute ambient sound' : 'Play ambient sound'}
      aria-pressed={enabled}
      onClick={() => {
        if (!enabled) open()
        toggle(!enabled)
      }}
    >
      {[5, 12, 19, 10, 6].map((height, i) => (
        <i key={height} style={{ height, animationDelay: i * -0.28 + 's' }} />
      ))}
    </button>
  )
}
