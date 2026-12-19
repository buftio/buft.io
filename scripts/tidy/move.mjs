#!/usr/bin/env node
// node scripts/tidy/move.mjs <moves.tsv> [--stage S] [--dry]
// node scripts/tidy/move.mjs --check
//
// Moves files by a table and rewrites every path that points at them, so the
// same table can be replayed on a newer main instead of rebasing a big rename.
// Table lines: `stage<TAB>old<TAB>new`. A path ending in "/" is a folder
// prefix; a file line beats a folder line, a longer folder beats a shorter one.
// A line whose old path is a glob (a/b/**) rewrites that exact glob in
// config arrays into the comma-separated globs on the right; use it where a
// folder splits and the tool cannot keep a glob's meaning on its own.
// `--stage S` applies S and every stage listed before it in the table.
// Re-runs are no-ops: a line whose files already sit at the new path is done.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { scan, resolveRef, rewriteRef } from './refs.mjs'

const posix = path.posix
const root = execFileSync('git', ['rev-parse', '--show-toplevel'])
  .toString()
  .trim()
const abs = (p) => path.join(root, p)

const args = process.argv.slice(2)
const flag = (name) => args.includes(name)
const stageArg = args.includes('--stage')
  ? args[args.indexOf('--stage') + 1]
  : null
const tablePath = args.find(
  (a, i) => !a.startsWith('--') && args[i - 1] !== '--stage',
)

if (!tablePath && !flag('--check')) {
  console.error(
    'usage: node scripts/tidy/move.mjs <moves.tsv> [--stage S] [--dry]\n       node scripts/tidy/move.mjs --check',
  )
  process.exit(2)
}

function gitFiles(...extra) {
  const out = execFileSync('git', ['ls-files', '-z', ...extra], {
    cwd: root,
    maxBuffer: 1 << 28,
  })
  return out
    .toString()
    .split('\0')
    .filter(
      (p) => p && fs.statSync(abs(p), { throwIfNoEntry: false })?.isFile(),
    )
}

const tracked = new Set(gitFiles())
const files = new Set([
  ...tracked,
  ...gitFiles('--others', '--exclude-standard'),
])

const fail = (msg) => {
  console.error('move: ' + msg)
  process.exit(1)
}

function readTable(file) {
  const lines = []
  const text = fs.readFileSync(file, 'utf8')
  text.split('\n').forEach((raw, i) => {
    const line = raw.replace(/\r$/, '')
    if (!line.trim() || line.trimStart().startsWith('#')) return
    const cols = line.split('\t').map((c) => c.trim())
    if (i === 0 && cols[0] === 'stage') return
    if (cols.length !== 3 || cols.some((c) => !c))
      fail(`${file}:${i + 1}: want stage<TAB>old<TAB>new, got "${line}"`)
    const [stage, from, to] = cols.map((c, k) =>
      k ? c.replace(/^\.\//, '') : c,
    )
    if (/[*?{[]/.test(from)) {
      lines.push({
        stage,
        from,
        to: to.split(',').map((g) => g.trim()),
        glob: true,
        where: `${file}:${i + 1}`,
      })
      return
    }
    const dir = from.endsWith('/')
    if (dir !== to.endsWith('/'))
      fail(`${file}:${i + 1}: both paths must end in "/" for a folder line`)
    lines.push({ stage, from, to, dir, where: `${file}:${i + 1}` })
  })
  return lines
}

// Works out every file move from the table against today's tree, plus the
// "virtual" old paths of lines already applied, so stale importers still resolve.
function plan(lines) {
  const stages = [...new Set(lines.map((l) => l.stage))]
  if (stageArg && !stages.includes(stageArg))
    fail(`no stage "${stageArg}" in the table (have ${stages.join(', ')})`)
  const upto = stageArg ? stages.indexOf(stageArg) : stages.length - 1
  const active = (l) => stages.indexOf(l.stage) <= upto
  const globs = lines.filter((l) => l.glob && active(l))
  lines = lines.filter((l) => !l.glob)

  const fileLines = new Map()
  for (const l of lines.filter((l) => !l.dir)) {
    if (fileLines.has(l.from)) fail(`${l.where}: ${l.from} is listed twice`)
    fileLines.set(l.from, l)
  }
  const dirLines = lines
    .filter((l) => l.dir)
    .sort((a, b) => b.from.length - a.from.length)
  const lineFor = (f) =>
    fileLines.get(f) ?? dirLines.find((l) => f.startsWith(l.from))
  const target = (f, l) => (l.dir ? l.to + f.slice(l.from.length) : l.to)

  const moves = new Map()
  const used = new Set()
  for (const f of files) {
    const l = lineFor(f)
    if (!l) continue
    used.add(l)
    if (active(l) && target(f, l) !== f) moves.set(f, target(f, l))
  }

  const virtual = new Map()
  for (const l of lines.filter(active)) {
    if (used.has(l)) continue
    if (!l.dir) {
      if (files.has(l.to)) virtual.set(l.from, l.to)
      else if (fs.existsSync(abs(l.from)))
        fail(`${l.where}: ${l.from} is a folder, end both paths with "/"`)
      else
        fail(
          `${l.where}: ${l.from} does not exist and is not at ${l.to} either`,
        )
      continue
    }
    const landed = [...files].filter((f) => f.startsWith(l.to))
    if (!landed.length) fail(`${l.where}: nothing under ${l.from} or ${l.to}`)
    for (const f of landed) {
      const old = l.from + f.slice(l.to.length)
      if (!files.has(old) && lineFor(old) === l) virtual.set(old, f)
    }
  }

  const leaving = new Set(moves.keys())
  const seen = new Map()
  for (const [from, to] of moves) {
    if (seen.has(to)) fail(`${seen.get(to)} and ${from} both move to ${to}`)
    seen.set(to, from)
    if (files.has(to) && !leaving.has(to))
      fail(`${from} → ${to}: destination already exists`)
    if (!files.has(to) && fs.existsSync(abs(to)))
      fail(`${from} → ${to}: destination exists on disk (ignored or a folder)`)
    if ([...files].some((f) => f.startsWith(to + '/')))
      fail(`${from} → ${to}: destination is a folder`)
  }
  return { moves, virtual, globs }
}

// What one config glob becomes after every active glob line, in table order.
function globList(glob, globs) {
  let list = [glob]
  for (const l of globs) {
    const at = list.indexOf(l.from)
    if (at < 0) continue
    const add = l.to.filter((g) => g === l.from || !list.includes(g))
    list = [...list.slice(0, at), ...add, ...list.slice(at + 1)]
  }
  return list
}

// Moves that land on a path another move vacates go after it; a cycle is refused.
function ordered(moves) {
  const out = []
  const done = new Set()
  const visit = (from, trail = new Set()) => {
    if (done.has(from)) return
    if (trail.has(from)) fail(`moves form a cycle through ${from}`)
    trail.add(from)
    const to = moves.get(from)
    if (moves.has(to)) visit(to, trail)
    done.add(from)
    out.push([from, to])
  }
  for (const from of moves.keys()) visit(from)
  return out
}

function applyMoves(moves) {
  const batches = new Map()
  const single = []
  for (const [from, to] of ordered(moves)) {
    fs.mkdirSync(path.dirname(abs(to)), { recursive: true })
    if (!tracked.has(from)) fs.renameSync(abs(from), abs(to))
    else if (posix.basename(from) === posix.basename(to) && !moves.has(to)) {
      const dir = posix.dirname(to)
      batches.set(dir, [...(batches.get(dir) ?? []), from])
    } else single.push([from, to])
  }
  for (const [from, to] of single)
    execFileSync('git', ['mv', '--', from, to], { cwd: root })
  for (const [dir, sources] of batches)
    for (let i = 0; i < sources.length; i += 200)
      execFileSync(
        'git',
        ['mv', '--', ...sources.slice(i, i + 200), dir + '/'],
        { cwd: root },
      )
  const emptied = new Set([...moves.keys()].map((f) => posix.dirname(f)))
  for (const dir of [...emptied].sort((a, b) => b.length - a.length)) {
    for (let d = dir; d && d !== '.'; d = posix.dirname(d)) {
      const full = abs(d)
      if (!fs.existsSync(full) || fs.readdirSync(full).length) break
      fs.rmdirSync(full)
    }
  }
}

const scanned = (f) =>
  /\.(ts|tsx|js|jsx|mjs|cjs|css|json)$/.test(f) &&
  (/^(src|tests|scripts|public)\//.test(f) ||
    (!f.includes('/') && f !== 'package-lock.json'))

// Resolves every reference in the tree as it is now and returns the edits the
// table implies, plus whatever does not resolve.
function survey(moves, virtual, globs = []) {
  const known = new Set([...files, ...virtual.keys()])
  const dirs = new Set()
  for (const f of known)
    for (let d = posix.dirname(f); d !== '.'; d = posix.dirname(d)) dirs.add(d)
  const where = (p) => moves.get(p) ?? virtual.get(p) ?? p
  const after = new Set([...files].map(where))
  const tree = { files, known, dirs, where, after }
  const edits = new Map()
  const broken = []
  const warnings = []
  for (const file of [...files].filter(scanned).sort()) {
    const text = fs.readFileSync(abs(file), 'utf8')
    const changes = []
    for (const ref of scan(text, file)) {
      if (file.endsWith('.json') && globs.some((l) => l.from === ref.spec)) {
        const indent = text.slice(
          text.lastIndexOf('\n', ref.start) + 1,
          ref.start - 1,
        )
        const list = globList(ref.spec, globs).filter(
          (g) => g === ref.spec || !text.includes(`"${g}"`),
        )
        const next = list.join(`",\n${indent}"`)
        if (!next)
          warnings.push(
            `${file}: ${ref.spec} maps to nothing new; drop it by hand`,
          )
        else if (next !== ref.spec) changes.push({ ...ref, next })
        continue
      }
      const hit = resolveRef(ref, file, tree)
      if (!hit) {
        if (ref.strict)
          broken.push(`${file}:${lineOf(text, ref.start)}  ${ref.spec}`)
        continue
      }
      const next = rewriteRef(ref, hit, file, tree)
      if (next.warn)
        warnings.push(
          `${file}:${lineOf(text, ref.start)}  ${ref.spec}: ${next.warn}`,
        )
      if (next.spec && next.spec !== ref.spec)
        changes.push({ ...ref, next: next.spec })
    }
    if (changes.length) edits.set(file, { text, changes })
  }
  return { edits, broken, warnings }
}

const lineOf = (text, at) => text.slice(0, at).split('\n').length

function rewritten({ text, changes }) {
  let out = text
  for (const c of [...changes].sort((a, b) => b.start - a.start))
    out = out.slice(0, c.start) + c.next + out.slice(c.start + c.spec.length)
  return out
}

function report(broken, warnings) {
  for (const w of warnings) console.warn('warn  ' + w)
  if (!broken.length) return true
  console.error(`unresolved (${broken.length}):`)
  for (const b of broken) console.error('  ' + b)
  return false
}

if (flag('--check') && !tablePath) {
  const { broken, warnings } = survey(new Map(), new Map())
  const ok = report(broken, warnings)
  if (ok)
    console.log(
      `check: every path in ${[...files].filter(scanned).length} files resolves`,
    )
  process.exit(ok ? 0 : 1)
}

const { moves, virtual, globs } = plan(readTable(path.resolve(tablePath)))
const { edits, broken, warnings } = survey(moves, virtual, globs)
const where = (f) => moves.get(f) ?? f

if (flag('--dry') || flag('--check')) {
  for (const [from, to] of moves) console.log(`mv  ${from} → ${to}`)
  for (const [file, { changes }] of edits)
    for (const c of changes)
      console.log(`ed  ${where(file)}: ${c.spec} → ${c.next}`)
  console.log(
    `${moves.size} moves, ${[...edits.values()].reduce((n, e) => n + e.changes.length, 0)} rewrites in ${edits.size} files, ${virtual.size} paths already moved`,
  )
  process.exit(report(broken, warnings) ? 0 : 1)
}

if (broken.length) {
  report(broken, warnings)
  fail('fix the unresolved paths above (or run --check) before moving')
}
applyMoves(moves)
for (const [file, edit] of edits)
  fs.writeFileSync(abs(where(file)), rewritten(edit))
console.log(
  `${moves.size} moves, ${edits.size} files rewritten, ${virtual.size} paths already moved`,
)
for (const w of warnings) console.warn('warn  ' + w)
try {
  execFileSync(process.execPath, [import.meta.filename, '--check'], {
    cwd: root,
    stdio: 'inherit',
  })
} catch {
  process.exit(1)
}
