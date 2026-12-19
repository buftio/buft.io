'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ChevronRight,
  Check,
  Download,
  Rotate3D,
  Redo2,
  RotateCw,
  Search,
  Undo2,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react'

import { useReaderReturn } from '../../kit/use-reader-return'
import { WaterGarden } from '../water/water-garden'
import { Block, type Tool } from './block'
import { Pose } from './pose'
import { Table, type StudioView } from './table'
import { initial, work } from './play'
import { loadCarving } from './keepsake'

const rack = [
  { name: 'Cut', tip: 'Lettering chisel', tool: 'chisel' },
  { name: 'Shape', tip: 'Roundel', tool: 'roundel' },
] as const

const turns = [
  ['left', -1, 0],
  ['up', 0, -1],
  ['right', 1, 0],
  ['down', 0, 1],
] as const

export function Studio() {
  const [garden, setGarden] = useState(false)
  const [flat, setFlat] = useState(false)
  const [state, update] = useState(initial)
  const [exporting, setExporting] = useState(false)
  const [failed, setFailed] = useState(false)
  const [sound, setSound] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const lens = useRef<HTMLCanvasElement>(null)
  const stone = useRef<{ block: Block; pose: Pose } | null>(null)
  const control = useRef<ReturnType<typeof work> | null>(null)
  const reader = useReaderReturn()
  useEffect(() => {
    const route = () => setGarden(location.hash === '#water')
    window.addEventListener('hashchange', route)
    route()
    return () => window.removeEventListener('hashchange', route)
  }, [])
  useEffect(() => {
    const element = canvas.current
    const detail = lens.current
    if (!element || !detail || garden || location.hash === '#water') return
    let mounted = true
    if (!stone.current) {
      const carving = loadCarving()
      stone.current = {
        block: new Block(carving?.saved),
        pose: new Pose(carving?.rotation),
      }
    }
    const { block, pose } = stone.current
    const table = new Table()
    table.resize(element)
    function attach(view: StudioView) {
      if (!mounted) return view.dispose()
      control.current = work(
        element!,
        detail!,
        table,
        block,
        pose,
        view,
        update,
      )
    }
    const fallback = () => {
      if (!mounted) return
      update(initial)
      setSound(false)
      setFlat(true)
    }
    if (flat)
      void import('./flat').then(({ drawing }) => {
        if (mounted) attach(drawing(element, table, block, pose))
      })
    else {
      element.addEventListener('webglcontextlost', fallback)
      if (!window.WebGL2RenderingContext) fallback()
      else
        void import('./workbench')
          .then(async ({ workbench }) => {
            if (mounted) attach(await workbench(element, table, block, pose))
          })
          .catch(fallback)
    }
    return () => {
      mounted = false
      element.removeEventListener('webglcontextlost', fallback)
      control.current?.close()
      control.current = null
    }
  }, [flat, garden])
  function switchMode(water: boolean) {
    history.replaceState(
      history.state,
      '',
      location.pathname + location.search + (water ? '#water' : ''),
    )
    setSound(false)
    update(initial)
    setGarden(water)
  }
  async function download() {
    const target = stone.current
    if (!target || exporting || !target.block.marked) return
    setExporting(true)
    setFailed(false)
    const field = target.block.field.slice(),
      rotation = target.pose.rotation.clone()
    try {
      const { model } = await import('./model')
      const file = await model(field, rotation)
      const link = document.createElement('a')
      link.download = 'soapstone.glb'
      link.href = URL.createObjectURL(file)
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    } catch {
      setFailed(true)
    } finally {
      setExporting(false)
    }
  }
  async function listen() {
    const current = control.current
    if (current) {
      const audible = await current.toggle()
      if (control.current === current) setSound(audible)
    }
  }
  const hover = (tool: Tool | null) => control.current?.hover(tool)
  if (garden) return <WaterGarden onCarve={() => switchMode(false)} />
  return (
    <main
      className="toy carving"
      data-tool={state.tool}
      data-turning={state.inspecting || undefined}
      data-loaded={state.ready || undefined}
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
        <h1>
          <span>Stone </span>carving
        </h1>
        <button
          id="toy-sound"
          aria-label="Carving sounds"
          aria-pressed={sound}
          disabled={!state.ready}
          onClick={listen}
          title={sound ? 'Mute' : 'Listen'}
        >
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
        <button
          aria-label="Undo"
          title="Undo"
          id="undo"
          disabled={!state.undo}
          onClick={() => control.current?.change('undo')}
        >
          <Undo2 />
        </button>
        <button
          aria-label="Redo"
          title="Redo"
          id="redo"
          disabled={!state.redo}
          onClick={() => control.current?.change('redo')}
        >
          <Redo2 />
        </button>
        <button
          aria-label="Reset"
          title="Fresh stone"
          id="reset"
          disabled={!state.marked}
          onClick={() => control.current?.change('reset')}
        >
          <RotateCw />
        </button>
      </header>
      <div role="application" aria-label="Stone carving">
        <canvas
          key={String(flat)}
          id="surface"
          tabIndex={0}
          ref={canvas}
          data-ready={state.ready ? '' : undefined}
          data-flat={flat ? '' : undefined}
          aria-label="Carve a stone cube"
          aria-describedby="carve-controls"
        />
        <i className="split-line" hidden aria-hidden="true" />
        <canvas
          id="detail"
          data-ready=""
          width="272"
          height="272"
          hidden
          ref={lens}
          aria-hidden="true"
        />
      </div>
      <div className="sr-only" id="carve-controls">
        Drag to carve or use the arrow keys. Enter lowers and lifts the tool.
        Press 1 for a narrow cut or 2 for a broad hollow. Cut straight from an
        edge past the far edge to split the stone. M toggles the magnifier.
        Retrace a cut to go deeper. Hold Shift for fine steps. Drag the mat to
        turn the cube. R toggles turning. In Turn, tap a face to square it up or
        tap the mat to reset the view. Rotate with the arrow keys. Home restores
        the original view.
      </div>
      {!flat && state.ready && (
        <button
          type="button"
          className="wick"
          aria-label="Low side light"
          title={
            state.lowLight
              ? 'Turn up the lantern'
              : 'Lower the light to see the grain'
          }
          aria-pressed={state.lowLight}
          onClick={() => control.current?.lantern()}
        />
      )}
      {state.inspecting && (
        <fieldset className="quarter-turns" aria-label="Quarter turns">
          {turns.map(([dir, dx, dy]) => (
            <button
              key={dir}
              type="button"
              className={'roll-' + dir}
              title={'Turn ' + dir + ' 90°'}
              aria-label={'Turn ' + dir + ' 90°'}
              onClick={() => control.current?.roll(dx, dy)}
            >
              <ChevronRight />
            </button>
          ))}
        </fieldset>
      )}
      <fieldset className="carving-rack" aria-label="Stone chisels">
        {rack.map(({ name, tip, tool }, i) => (
          <button
            type="button"
            key={name}
            title={
              tip +
              ' (' +
              (i + 1) +
              ') · ' +
              (i
                ? 'Retrace a hollow to go deeper'
                : 'Score straight across two edges to split')
            }
            onPointerEnter={() => hover(tool)}
            onPointerLeave={() => hover(null)}
            onFocus={() => hover(tool)}
            onBlur={() => hover(null)}
            aria-pressed={!state.inspecting && state.tool === tool}
            aria-label={name + ' · ' + tip}
            onClick={() => control.current?.choose(tool)}
          >
            <span>{name}</span>
            <small aria-hidden="true">
              {i ? 'Retrace to deepen' : 'Edge to edge splits'}
            </small>
          </button>
        ))}
      </fieldset>
      <footer className="carving-links">
        <button className="switch-studio" onClick={() => switchMode(true)}>
          <Waves />
          Water garden
        </button>
        <button
          type="button"
          className="switch-studio rotate-stone"
          aria-pressed={state.inspecting}
          aria-label={state.inspecting ? 'Put stone down' : 'Turn stone'}
          disabled={!state.ready}
          title="Turn stone (R)"
          onClick={() => control.current?.inspect()}
        >
          {state.inspecting ? (
            <>
              <Check />
              Done
            </>
          ) : (
            <>
              <Rotate3D />
              Turn
            </>
          )}
        </button>
        {state.marked && state.inspecting ? (
          <button
            className="switch-studio"
            aria-label="Download carving as a 3D model"
            title="Download 3D model (.glb)"
            disabled={exporting}
            aria-busy={exporting}
            onClick={download}
          >
            <Download />
          </button>
        ) : (
          <button
            className="switch-studio"
            aria-pressed={state.lens}
            aria-label="Magnifier"
            title="Magnifier (M)"
            onClick={() => control.current?.magnify()}
          >
            <Search />
          </button>
        )}
      </footer>
      <output className="sr-only">{state.status}</output>
      {failed && state.inspecting ? (
        <p role="alert">Could not export. Try again or undo the last cut.</p>
      ) : (
        state.error && (
          <p role="alert">Storage unavailable. This carving is temporary.</p>
        )
      )}
    </main>
  )
}
