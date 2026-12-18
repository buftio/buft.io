// Chrome compiles hinted chunks on a background thread as they stream in
// instead of pausing the page the first time each function runs.
// Nearly every chunk runs as soon as it arrives, so hint them all.
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const hint = '//# allFunctionsCalledOnLoad\n'
const folder = fileURLToPath(
  new URL('../.next/static/chunks/', import.meta.url),
)

let hinted = 0
for (const entry of await readdir(folder, { recursive: true })) {
  if (!entry.endsWith('.js')) continue
  const file = join(folder, entry)
  const code = await readFile(file, 'utf8')
  if (code.startsWith(hint)) continue
  await writeFile(file, hint + code)
  hinted++
}
console.log(`compile hints: ${hinted} chunks`)
