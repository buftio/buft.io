import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { projects } from '../src/lib/projects.ts'
import {
  glitePaper,
  multiversePath,
  shrinePath,
  siteUrl,
  wabi,
} from '../src/lib/site.ts'

// Run after a build. Inspect the HTML a reader gets before any React code runs.
const read = (file) => readFile('.next/server/app/' + file, 'utf8')
const map = await read('sitemap.xml.body')
const paths = ['/', '/cv', '/thanks', ...projects.map((p) => '/p/' + p.slug)]
const urls = Array.from(map.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1])
const sitemapPaths = [...paths, shrinePath, multiversePath]
assert.deepEqual(urls.sort(), sitemapPaths.map((path) => siteUrl + path).sort())
const titles = new Set()
for (const path of paths) {
  const source = await read((path === '/' ? 'index' : path.slice(1)) + '.html')
  const data = JSON.parse(
    source.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1],
  )
  const html = source.replace(/<script\b[^>]*>.*?<\/script>/gs, '')
  const title = html.match(/<title>(.*?)<\/title>/)?.[1]
  assert(title?.includes('Igor Ostanin'), path)
  titles.add(title)
  assert.equal(html.match(/<h1\b/g)?.length, 1, path)
  assert(!html.includes('noindex'), path)
  assert(
    html.includes(
      `rel="canonical" href="${path === '/' ? siteUrl : siteUrl + path}"`,
    ),
    path,
  )
  assert(html.includes('property="og:image"'), path)
  if (path === '/thanks') {
    assert.equal(data.author.name, 'Igor Ostanin')
    assert(html.includes('href="https://theyearofgreta.com/"'))
    assert(html.includes('href="/"'))
    continue
  }
  if (path.startsWith('/p/')) {
    assert.match(html, /<h1 id="project-heading">/)
    assert.equal(data['@graph'][0].author.name, 'Igor Ostanin')
    continue
  }
  assert(html.includes(`href="${wabi.url}"`), path)
  for (const project of projects)
    assert(html.includes(`href="/p/${project.slug}"`), project.slug)
  if (path === '/') {
    assert.match(html, /<a [^>]*href="\/cv"/)
    const person = data['@graph'].find((item) => item['@type'] === 'Person')
    assert.equal(person.worksFor.url, wabi.url)
    assert.equal(person.name, 'Igor Ostanin')
  } else {
    assert(html.includes('href="/thanks"'))
    assert(html.includes(`href="${glitePaper.url}"`))
    assert.equal(data.about.url, siteUrl + '/')
  }
}
assert.equal(titles.size, paths.length)
assert(!(await read('_not-found.html')).includes('rel="canonical"'))
console.log(
  'Checked crawlable HTML for ' +
    paths.length +
    ' portfolio pages and the 404 page.',
)
