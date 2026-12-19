// Finds path strings in source, config and CSS text, resolves them against the
// repo tree, and spells them again for where files are going. move.mjs drives it.
import path from 'node:path'

const posix = path.posix
const EXTS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json', '.css']
const CODE = /\.(ts|tsx|js|jsx|mjs|cjs|json|css)$/
const QUOTED =
  /(['"`])((?:\.{1,2}\/|@\/|(?:src|tests|scripts|public)\/)[^'"`\n\\]*)\1/g
const MODULE =
  /(?:\bfrom|\bimport|\bimport\s*\(|\brequire\s*\(|\brequire\.resolve\s*\(|@import(?:\s+url\()?)\s*$/
const URL_CALL = /\bnew\s+URL\s*\(\s*$/
const META_URL = /^\s*,\s*import\.meta\.url\b/
const ROOTED = /^(?:\.\/)?(?:src|tests|scripts|public)\/[^/'"`]/
const GLOB = /[*?{[]/

// Every quoted path in the text, with what kind of place it sits in:
// module (import/export/require/@import), url (new URL(…, import.meta.url)) or other.
export function scan(text) {
  const refs = []
  for (const m of text.matchAll(QUOTED)) {
    const quote = m.index
    const start = quote + 1
    const spec = m[2]
    if (spec.includes('${')) continue
    const before = text.slice(Math.max(0, quote - 80), quote)
    const after = text.slice(start + spec.length + 1, start + spec.length + 60)
    let ctx = 'other'
    if (MODULE.test(before)) ctx = 'module'
    else if (URL_CALL.test(before) && META_URL.test(after)) ctx = 'url'
    const rooted = ROOTED.test(spec)
    const local = /^(\.{1,2}\/|@\/)/.test(spec)
    const strict =
      (ctx === 'module' && local) ||
      (ctx === 'url' && CODE.test(spec.split(/[?#]/)[0])) ||
      (ctx === 'other' && rooted)
    refs.push({ start, spec, ctx, strict })
  }
  return refs
}

const inside = (p) => p !== '..' && !p.startsWith('../') && !posix.isAbsolute(p)

function lookup(p, tree, exact) {
  if (!inside(p)) return null
  if (tree.known.has(p)) return { kind: 'file', path: p, via: 'exact' }
  if (!exact) {
    for (const ext of EXTS)
      if (tree.known.has(p + ext))
        return { kind: 'file', path: p + ext, via: 'ext' }
    for (const ext of EXTS)
      if (tree.known.has(p + '/index' + ext))
        return { kind: 'file', path: p + '/index' + ext, via: 'index' }
  }
  if (p === '.' || tree.dirs.has(p)) return { kind: 'dir', path: p }
  return null
}

function globHit(p, tree) {
  const segments = p.split('/')
  const prefix =
    segments
      .slice(
        0,
        segments.findIndex((s) => GLOB.test(s)),
      )
      .join('/') || '.'
  if (prefix !== '.' && !tree.dirs.has(prefix)) return null
  return { kind: 'glob', path: p, prefix }
}

// Resolves one reference against the tree as it is now (plus already-moved
// old paths). Returns null when it points at nothing.
export function resolveRef(ref, file, tree) {
  const [, body, suffix] = ref.spec.match(/^([^?#]*)(.*)$/)
  const slash = body.length > 1 && body.endsWith('/')
  const clean = slash ? body.slice(0, -1) : body
  const from = posix.dirname(file)
  const rel = /^\.{1,2}(\/|$)/.test(clean)
  const alias = clean.startsWith('@/')
  const rooted = ROOTED.test(body)
  const tag = (hit, base) =>
    hit && { ...hit, base, slash, suffix, dot: body.startsWith('./') }

  if (ref.ctx === 'other' && rooted) {
    const p = posix.normalize(clean)
    if (GLOB.test(p)) return tag(globHit(p, tree), 'root')
    const hit = lookup(p, tree, false)
    if (hit || slash || ![...tree.known].some((f) => f.startsWith(p)))
      return tag(hit, 'root')
    return tag({ kind: 'prefix', path: p }, 'root')
  }
  if (ref.ctx === 'url') {
    if (!rel) return null
    return tag(lookup(posix.join(from, clean), tree, true), 'rel')
  }
  const own = alias
    ? lookup('src/' + clean.slice(2), tree, false)
    : rel && lookup(posix.join(from, clean), tree, false)
  if (own?.kind === 'file') return tag(own, alias ? 'alias' : 'rel')
  if (rooted) {
    const hit = lookup(posix.normalize(clean), tree, false)
    if (hit?.kind === 'file') return tag(hit, 'root')
  }
  return null
}

// Where the files starting with a path prefix go: one new prefix, unchanged,
// or split across several places (a warning).
function mapPrefix(pre, tree) {
  const targets = new Set()
  let stay = 0
  for (const f of tree.known) {
    if (!f.startsWith(pre)) continue
    const to = tree.where(f)
    const rest = f.slice(pre.length)
    if (to === f) stay++
    else if (to.endsWith(rest))
      targets.add(to.slice(0, to.length - rest.length))
    else targets.add('(' + posix.dirname(to) + ')')
  }
  if (!targets.size) return { to: pre }
  if (targets.size === 1 && !stay && ![...targets][0].startsWith('('))
    return { to: [...targets][0] }
  return {
    to: pre,
    split: [...targets].join(', ') + (stay ? `, and ${stay} files stay` : ''),
  }
}

function mapDir(dir, tree) {
  if (dir === '.') return { to: '.' }
  const { to, split } = mapPrefix(dir + '/', tree)
  return { to: to.slice(0, -1), split }
}

const sameSet = (a, b) => a.size === b.size && [...a].every((x) => b.has(x))

function rewriteGlob(hit, tree) {
  const matches = (set, glob) =>
    new Set([...set].filter((f) => posix.matchesGlob(f, glob)))
  const want = new Set([...matches(tree.files, hit.path)].map(tree.where))
  if (sameSet(want, matches(tree.after, hit.path))) return {}
  const moved = mapDir(hit.prefix, tree)
  if (!moved.split && moved.to !== hit.prefix) {
    const glob = moved.to + hit.path.slice(hit.prefix.length)
    if (sameSet(want, matches(tree.after, glob))) return { path: glob }
  }
  return {
    warn: `glob would no longer cover the same ${want.size} files; fix by hand`,
  }
}

function spell(target, hit, newFile) {
  let p = target
  if (hit.via === 'ext') p = p.slice(0, -posix.extname(p).length)
  if (hit.via === 'index')
    p = posix.basename(p).startsWith('index.')
      ? posix.dirname(p)
      : p.slice(0, -posix.extname(p).length)
  let base = hit.base
  if (base === 'alias' && !p.startsWith('src/')) base = 'rel'
  let out
  if (base === 'alias') out = '@/' + p.slice(4)
  else if (base === 'root') out = (hit.dot ? './' : '') + p
  else {
    const r = posix.relative(posix.dirname(newFile), p) || '.'
    out = r === '.' || r === '..' || r.startsWith('../') ? r : './' + r
  }
  return out + (hit.slash ? '/' : '') + hit.suffix
}

// The reference spelled for the new layout; {} when nothing changes.
export function rewriteRef(ref, hit, file, tree) {
  const newFile = tree.where(file)
  if (hit.kind === 'glob') {
    const g = rewriteGlob(hit, tree)
    return g.path ? { spec: (hit.dot ? './' : '') + g.path + hit.suffix } : g
  }
  if (hit.kind === 'prefix') {
    const moved = mapPrefix(hit.path, tree)
    if (moved.split)
      return {
        warn: `files starting with it split across ${moved.split}; fix by hand`,
      }
    return moved.to === hit.path
      ? {}
      : { spec: (hit.dot ? './' : '') + moved.to + hit.suffix }
  }
  if (hit.kind === 'dir') {
    const moved = mapDir(hit.path, tree)
    const warn =
      moved.split && `folder splits across ${moved.split}; fix by hand`
    if (moved.to === hit.path && newFile === file) return { warn }
    return { spec: spell(moved.to, { ...hit, via: 'exact' }, newFile), warn }
  }
  const target = tree.where(hit.path)
  if (target === hit.path && newFile === file) return {}
  return { spec: spell(target, hit, newFile) }
}
