'use client'

import { hasShortcutModifier } from '@/lib/keyboard'
import type { StoryProps } from '../../components/project-dialog'
import { useGameProgress } from '../../components/use-game-progress'
import { useVisibleMotion } from '../../components/use-visible-motion'

import { Conservatory } from './conservatory'
import { Pendant } from '../../components/lumiprobe/pendant'
import { Loupe } from './loupe'
import '@/worlds/lumiprobe/lumiprobe.css'
import '@/worlds/lumiprobe/lumiprobe-furniture.css'
import '@/worlds/lumiprobe/lumiprobe-glossary.css'
import '@/worlds/lumiprobe/lumiprobe-responsive.css'
import '@/worlds/lumiprobe/lumiprobe-names.css'
import './loupe.css'

import { challenges } from './challenges'
import Bench from './bench'
import {
  useEffect,
  useCallback,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react'
import { ArrowUpRight } from 'lucide-react'
import { SceneBoundary } from '../../components/scene-boundary'
import { Clipboard, Dish, Laptop, TrashButton } from './controls'
import {
  attachmentError,
  MAX_CARBONS,
  moveAtom,
  removeAtom,
  canRemoveAtom,
  type Element,
} from './molecule'
import { ATOM_HELP_ID, Overlay } from './overlay'
import {
  atomWorld,
  BEAD_Y,
  fitMolecule,
  project,
  unproject,
  viewFor,
} from './projection'
import { isEnd, socketsFor, useDrag, type Source } from './use-drag'
import { useLab } from './use-lab'
import { Reaction } from './reaction'
import { propPoses } from './prop-placement'
import { useSample } from './try-it'
import { ChemistryTerm } from './chemistry-term'
import { FullscreenButton, useFullscreen } from '../../components/fullscreen'

const STEP = 0.35

function useSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const measure = () =>
      setSize((current) =>
        current.width === element.offsetWidth &&
        current.height === element.offsetHeight
          ? current
          : { width: element.offsetWidth, height: element.offsetHeight },
      )
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return size
}

export default function LumiprobeStory({ reduced, onReady }: StoryProps) {
  const lab = useLab()
  useGameProgress(
    'lumiprobe',
    lab.phase !== 'intro',
    lab.completed.length === challenges.length ? 'won' : null,
  )
  const stage = useRef<HTMLDivElement>(null)
  const intro = useRef<HTMLElement>(null)
  useVisibleMotion(intro, !reduced)
  const size = useSize(stage)
  const [full, toggleFull] = useFullscreen(stage)
  const view = useMemo(
    () =>
      viewFor(
        size.width,
        size.height,
        size.width > 0 && matchMedia('(max-height: 500px)').matches,
      ),
    [size.width, size.height],
  )
  const board = useMemo(
    () => ({ panel: view.layout.clipboard, pose: propPoses(view).clipboard }),
    [view],
  )
  const sample = useSample(lab, view, reduced)
  const bottle = sample.active ? -1 : lab.task
  useVisibleMotion(stage, !reduced && sample.active)
  /* Refit only when the lab says the layout changed (add, remove, reconnect,
   * undo, new task) or the stage resizes. Plain moves keep the current fit so
   * the molecule does not slide under the pointer. */
  const [fitted, setFitted] = useState(() => ({
    revision: lab.layoutRevision,
    view,
    fit: fitMolecule(lab.molecule, view),
  }))
  if (fitted.revision !== lab.layoutRevision || fitted.view !== view)
    setFitted({
      revision: lab.layoutRevision,
      view,
      fit: fitMolecule(lab.molecule, view),
    })
  const fit = sample.active ? sample.fit : fitted.fit
  const [link, setLink] = useState<{ id: number; revision: number } | null>(
    null,
  )
  const linking = link?.revision === lab.layoutRevision ? link.id : null
  const setLinking = (id: number | null) =>
    setLink(id === null ? null : { id, revision: lab.layoutRevision })
  const [hintTask, setHintTask] = useState<number | null>(null)
  const [flat, setFlat] = useState(false)
  const handleSceneReady = useCallback(() => {
    setFlat(false)
    onReady()
  }, [onReady])
  /* A local note that expires as soon as the lab changes anything. */
  const stamp = `${lab.history.length}:${lab.message}:${lab.task}:${lab.selected}`
  const [note, setNote] = useState<{ text: string; stamp: string } | null>(null)
  const say = (text: string) => setNote({ text, stamp })
  const { drag, start, wasDrag } = useDrag(lab, stage, view, fit, (source) =>
    say(
      (source.kind === 'palette' &&
        attachmentError(lab.molecule, lab.selected, source.element)) ||
        'Drop it on a carbon bead.',
    ),
  )

  const lifted =
    drag?.kind === 'atom' &&
    (drag.target !== null || drag.overTrash) &&
    canRemoveAtom(lab.molecule, drag.id)
      ? lab.molecule.atoms.find((a) => a.id === drag.id)
      : null
  const held = drag?.kind === 'palette' ? drag.element : lifted?.element
  const shown =
    drag?.kind === 'atom' && !lifted
      ? moveAtom(lab.molecule, drag.id, drag.point.x, drag.point.y)
      : sample.molecule
  const source: Source | null =
    drag ?? (linking !== null ? { kind: 'atom', id: linking } : null)
  const sockets = socketsFor(lab.molecule, source)
  const overTrash = Boolean(lifted && drag?.overTrash)
  const supply = {
    C: MAX_CARBONS - lab.molecule.atoms.filter((a) => a.element === 'C').length,
    O: 1 - lab.molecule.atoms.filter((a) => a.element === 'O').length,
  }
  if (drag?.kind === 'palette') supply[drag.element]--
  const message =
    linking !== null
      ? 'Now pick the carbon it should connect to.'
      : note && note.stamp === stamp
        ? note.text
        : lab.message

  const onAtomDown = (id: number, event: PointerEvent<HTMLButtonElement>) => {
    if (linking !== null) return
    start({ kind: 'atom', id }, event)
  }
  const onAtomClick = (id: number) => {
    if (wasDrag()) return
    if (linking !== null) {
      if (sockets.includes(id)) lab.reconnect(linking, id)
      else if (id !== linking) say('Pick a carbon with a free connection.')
      setLinking(null)
      return
    }
    lab.select(id)
  }
  const onAtomKey = (id: number, event: KeyboardEvent<HTMLButtonElement>) => {
    if (hasShortcutModifier(event)) return
    const atom = lab.molecule.atoms.find((a) => a.id === id)
    if (!atom) return
    const nudge = (dx: number, dy: number) => {
      event.preventDefault()
      const at = project(
        atomWorld({ x: atom.x + dx * STEP, y: atom.y + dy * STEP }, fit),
        view,
      )
      const point = unproject(at.left, at.top, view, fit)
      lab.move(id, point.x, point.y)
    }
    if (event.key === 'ArrowLeft') nudge(-1, 0)
    else if (event.key === 'ArrowRight') nudge(1, 0)
    else if (event.key === 'ArrowUp') nudge(0, -1)
    else if (event.key === 'ArrowDown') nudge(0, 1)
    else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault()
      setLinking(null)
      lab.remove(id)
    } else if (event.key === 'r' || event.key === 'R') {
      event.preventDefault()
      if (linking === id) setLinking(null)
      else if (lab.molecule.atoms.length > 1 && isEnd(lab.molecule, id)) {
        lab.select(id)
        setLinking(id)
      } else say('Pick a bead at the end of the chain to move its bond.')
    } else if (event.key === 'Escape' && linking !== null) {
      event.preventDefault()
      setLinking(null)
    }
  }
  const onDishDown = (
    element: Element,
    event: PointerEvent<HTMLButtonElement>,
  ) => {
    if (linking !== null) return
    start({ kind: 'palette', element }, event)
  }
  const onDishClick = (element: Element) => {
    if (wasDrag()) return
    setLinking(null)
    lab.add(element)
  }
  const choose = (index: number) => {
    setLinking(null)
    setHintTask(null)
    lab.chooseTask(index, true)
  }
  const blocked = lab.phase !== 'building'
  const hasLayout = view.width > 0

  useEffect(() => {
    if (!hasLayout || lab.phase === 'intro') return
    const selector =
      lab.phase === 'building'
        ? '.lumi-atom[aria-pressed="true"]'
        : '.lumi-board-primary'
    stage.current
      ?.querySelector<HTMLElement>(selector)
      ?.focus({ preventScroll: true })
  }, [lab.phase, hasLayout])

  useEffect(() => {
    if (full || (lab.phase !== 'building' && !sample.middle)) return
    const bench = stage.current
    if (!bench) return
    const box = bench.getBoundingClientRect()
    const bar = bench.closest('dialog')?.querySelector('.project-window-bar')
    const top = bar?.getBoundingClientRect().bottom ?? 0
    if (sample.middle) {
      const tag = bench.querySelector('.lumi-next-tag')?.getBoundingClientRect()
      if (tag && tag.top > top && tag.bottom + 48 < window.innerHeight) return
    }
    if (box.bottom > window.innerHeight || box.top < top) {
      bench.scrollIntoView({
        block: box.height <= window.innerHeight - top ? 'start' : 'end',
        behavior: reduced ? 'instant' : 'smooth',
      })
    }
  }, [lab.phase, full, reduced, sample.middle])

  const stageClass = [
    'lumi-stage',
    flat && 'is-flat',
    view.narrow && 'is-stacked',
    drag && 'is-dragging',
    overTrash && 'is-over-trash',
    linking !== null && 'is-linking',
    lab.solved && 'is-solved',
    sample.active && 'is-sample',
    view.narrow && view.height < 498 && 'is-compact',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <article className={`lumi-story${reduced ? ' is-reduced' : ''}`}>
      <header className="lumi-intro" ref={intro}>
        <Conservatory />
        <Loupe progress={sample.progress} reduced={reduced} />
        <Pendant reduced={reduced} />
        <span className="lumi-words">Open-source contest winner</span>
        <h1 id="project-heading">Lumiprobe</h1>
        <p className="lumi-words">
          I built a Python parser that turns <ChemistryTerm term="SMILES" />{' '}
          notation into <ChemistryTerm term="IUPAC" /> names.
        </p>
      </header>

      <section className="lumi-bench" aria-label="Chemistry bench">
        <div
          className={stageClass}
          ref={stage}
          data-full={full ? '' : undefined}
        >
          <figure
            className="lumi-scene"
            aria-label="A sunlit wooden chemistry bench with five puzzle bottles on the back shelf, a task board on the left, and a laptop on the right. Charcoal carbon beads and a terracotta OH bead connect in the middle. Two dishes of spare beads and a tin bin sit along the front."
          >
            <SceneBoundary
              compact
              onFailure={() => {
                setFlat(true)
                onReady()
              }}
            >
              {view.width > 0 && (
                <Bench
                  view={view}
                  molecule={lifted ? removeAtom(shown, lifted.id) : shown}
                  selected={sample.active || lab.solved ? -1 : lab.selected}
                  lift={sample.lift}
                  fit={fit}
                  task={bottle}
                  completed={lab.completed}
                  solved={lab.solved}
                  celebration={lab.celebration}
                  overTrash={overTrash}
                  supply={supply}
                  board={board}
                  reduced={reduced}
                  onReady={handleSceneReady}
                />
              )}
            </SceneBoundary>
          </figure>
          {flat && (
            <div
              className="lumi-paper"
              style={{
                ...project(
                  [view.layout.moleculeX, BEAD_Y, view.layout.moleculeZ],
                  view,
                ),
                width: view.layout.safeWidth * view.unit,
                height: view.layout.safeDepth * view.unit * Math.SQRT1_2,
              }}
            />
          )}
          {lab.celebration && (
            <Reaction
              key={lab.celebration.started}
              event={lab.celebration}
              view={view}
              fit={fit}
              molecule={lab.molecule}
              reduced={reduced}
            />
          )}
          {sample.slide}
          <Overlay
            view={view}
            fit={fit}
            molecule={shown}
            selected={sample.active || lab.solved ? -1 : lab.selected}
            lift={sample.lift}
            dragging={drag?.kind === 'atom' ? drag.id : null}
            linking={linking}
            sockets={sockets}
            hot={drag?.target ?? null}
            task={bottle}
            completed={lab.completed}
            blocked={blocked}
            onChoose={choose}
            onAtomDown={onAtomDown}
            onAtomClick={onAtomClick}
            onAtomKey={onAtomKey}
          />
          {view.width > 0 && (
            <>
              <div className="lumi-props lumi-board-layer">
                <Clipboard
                  onCompare={sample.compare}
                  view={view}
                  lab={lab}
                  hint={hintTask === lab.task}
                  board={board}
                  onHint={() =>
                    setHintTask(hintTask === lab.task ? null : lab.task)
                  }
                />
              </div>
              <div
                className="lumi-props lumi-tools"
                data-passive={blocked || undefined}
              >
                <div
                  className="lumi-dishes"
                  aria-label="Spare beads"
                  inert={blocked}
                >
                  <Dish
                    element="C"
                    view={view}
                    count={supply.C}
                    dim={!lab.canAdd('C')}
                    onDown={(event) => onDishDown('C', event)}
                    onClick={() => onDishClick('C')}
                  />
                  <Dish
                    element="O"
                    view={view}
                    count={supply.O}
                    dim={!lab.canAdd('O')}
                    onDown={(event) => onDishDown('O', event)}
                    onClick={() => onDishClick('O')}
                  />
                </div>
                <Laptop view={view} lab={lab} message={message} />
                <TrashButton
                  disabled={blocked}
                  view={view}
                  hot={overTrash}
                  onClick={() => {
                    setLinking(null)
                    lab.remove()
                  }}
                />
              </div>
            </>
          )}
          <p id={ATOM_HELP_ID} className="sr-only">
            Press to select. Drag any atom to move it. Drop an end atom on a
            carbon to reattach it there, or on the bin to discard it. Arrow keys
            move the selected atom. Press R on an end atom, then choose a carbon
            to reattach it. Escape cancels. Delete discards an end atom.
          </p>
          {drag && held && (
            <span
              className={`lumi-ghost ${held === 'C' ? 'is-carbon' : 'is-oxygen'}`}
              style={{ left: drag.local.x, top: drag.local.y }}
              aria-hidden="true"
            >
              {held === 'C' ? 'C' : 'OH'}
            </span>
          )}

          <FullscreenButton
            full={full}
            onClick={toggleFull}
            className="lumi-full"
          />
        </div>
      </section>

      <footer className="lumi-notes">
        <p>
          Propan-1-ol and propan-2-ol have the same formula. The difference is
          where you put the red bead.
        </p>
        <a
          href="https://github.com/buftio/buftinom/blob/main/buftinom/README.md"
          target="_blank"
          rel="noreferrer"
        >
          View the Python code <ArrowUpRight size={16} />
        </a>
      </footer>
    </article>
  )
}
