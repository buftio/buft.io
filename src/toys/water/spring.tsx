'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  Hammer,
  RotateCw,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { readCuts } from './save'
import { useReaderReturn } from '../../components/use-reader-return'
import { Channels, pools } from './channels'
import { play, initial, type View } from './playing'

export function Spring({ onCarve }: { onCarve: () => void }) {
  const reader = useReaderReturn()
  const canvas = useRef<HTMLCanvasElement>(null)
  const control = useRef<ReturnType<typeof play> | null>(null)
  const [sound, setSound] = useState(false)
  const [state, update] = useState(initial)
  const [flat, setFlat] = useState(false)
  useEffect(() => {
    const element = canvas.current
    if (!element) return
    let mounted = true
    const fallback = () => {
      if (mounted) {
        setSound(false)
        update(initial)
        setFlat(true)
      }
    }
    const net = new Channels(readCuts())
    const attach = (view: View) => {
      if (!mounted) return view.dispose()
      control.current = play(element, net, view, update)
    }
    if (flat) {
      void import('./flat').then(({ etching }) => {
        if (mounted) attach(etching(element, net))
      })
    } else {
      element.addEventListener('webglcontextlost', fallback)
      if (!window.WebGL2RenderingContext) fallback()
      else
        void import('./stage')
          .then(async ({ stage }) => {
            if (mounted) attach(await stage(element, net))
          })
          .catch(fallback)
    }
    return () => {
      mounted = false
      element.removeEventListener('webglcontextlost', fallback)
      control.current?.close()
      control.current = null
    }
  }, [flat])
  async function listen() {
    const current = control.current
    if (current) {
      const audible = await current.toggle()
      if (control.current === current) setSound(audible)
    }
  }
  return (
    <main
      className="spring"
      data-complete={state.filled === 7 ? '' : undefined}
    >
      <header>
        {reader ? (
          <button
            type="button"
            aria-label={'Back to ' + reader}
            onClick={() => history.back()}
          >
            <ArrowLeft />
          </button>
        ) : (
          <Link
            prefetch={false}
            href="/"
            aria-label={
              state.saved ? 'See your carving on the lake' : 'Back to the lake'
            }
          >
            <ArrowLeft />
          </Link>
        )}
        <h1>Water garden</h1>
        <button
          id="spring-sound"
          aria-label="Garden sounds"
          aria-pressed={sound}
          disabled={!state.ready}
          onClick={listen}
          title={sound ? 'Mute' : 'Listen'}
        >
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
        <button
          aria-label="Undo"
          id="undo"
          disabled={!state.undo}
          onClick={() => control.current?.undo()}
        >
          <Undo2 />
        </button>
        <button
          aria-label="Reset"
          id="reset"
          disabled={!state.marked}
          onClick={() => control.current?.undo(true)}
        >
          <RotateCw />
        </button>
      </header>
      <div role="application" aria-label="Water garden">
        <canvas
          key={String(flat)}
          data-flat={flat ? '' : undefined}
          id="surface"
          tabIndex={0}
          data-ready={state.ready ? '' : undefined}
          data-water={state.filled}
          aria-label="Carve a stream"
          aria-describedby="river-controls"
          ref={canvas}
        />
      </div>
      <div className="sr-only" id="river-controls">
        Drag between the spring and the three basins, or tap the water then a
        destination. Arrow keys carve from the spring. Enter lifts or lowers
        your chisel. Tab for individual channels.
      </div>
      <div className="spring-skip">
        {pools.map((p, i) => (
          <button key={p.name} onClick={() => control.current?.water(i)}>
            Carve to the {p.name}
          </button>
        ))}
      </div>
      <button type="button" className="switch-studio" onClick={onCarve}>
        <Hammer />
        Stone carving
      </button>
      <output className="sr-only">{state.status}</output>
      {state.hint && <p>{state.hint}</p>}
      {state.saved && state.filled === 7 && (
        <Link prefetch={false} className="spring-return" href="/">
          See your carving on the lake <ArrowLeft />
        </Link>
      )}
    </main>
  )
}
