// Read the generated files only. Run the served-page and interaction checks separately.
import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

if (!process.argv[2]) throw new Error('Pass the private folder printed by npm run candidate')
const directory = resolve(process.argv[2])
const read = (file) => readFile(resolve(directory, file), 'utf8')
const source = await readFile(fileURLToPath(new URL('../field.html', import.meta.url)), 'utf8')
assert.match(source, /name="robots" content="noindex,nofollow"/)

const map = await read('sitemap.xml')
const urls = [...map.matchAll(/<loc>(.+?)<\/loc>/g)].map((m) => m[1])
const robots = await read('robots.txt')
const titles = new Set()
const descriptions = new Set()
const assets = new Set()
const reference = (page, tag, name) => {
  const value = page.match(new RegExp('<' + tag + ' ' + name + '="([^"]+)"'))?.[1]
  assert(value, 'Missing ' + tag)
  return value
}
if (urls.length) {
  const origin = new URL(urls[0]).origin
  assert(origin.startsWith('https://'))
  assert(robots.includes('Sitemap: ' + origin + '/sitemap.xml'))
  assert.equal(urls.length, new Set(urls).size)
  for (const url of urls) {
    const { pathname, origin: host } = new URL(url)
    assert.equal(host, origin)
    const en = pathname.replace(/^\/ar(?=\/|$)/, '') || '/'
    const ar = '/ar' + (en === '/' ? '' : en)
    const arabic = pathname === ar
    const home = en === '/'
    const page = await read((pathname === '/' ? 'index' : pathname.slice(1)) + '.html')
    assert(page.includes(arabic ? '<html lang="ar" dir="rtl">' : '<html lang="en" dir="ltr">'), url)
    assert.doesNotMatch(page, /noindex|We could not finish loading/i)
    assert.equal(page.match(/<h1\b/g)?.length, 1, url)
    assert.equal(reference(page, 'link rel="canonical"', 'href'), url)
    const title = page.match(/<title>([^<]+)<\/title>/)?.[1]
    const description = reference(page, 'meta name="description"', 'content')
    assert(title && !titles.has(title) && !descriptions.has(description), url)
    titles.add(title)
    descriptions.add(description)
    for (const [locale, target] of Object.entries({ en, ar, 'x-default': en })) {
      const other = reference(page, 'link rel="alternate" hreflang="' + locale + '"', 'href')
      assert.equal(other, origin + target)
      assert(urls.includes(other))
    }
    const graph = JSON.parse(page.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1])[
      '@graph'
    ]
    const entity = graph.find((node) => node['@id'] === url + '#page')
    assert.equal(entity.url, url)
    assert.equal(entity.publisher['@id'], origin + '/#organization')
    assert(graph.some((n) => n['@type'] === 'Organization' && n.name === 'KLYX' && n.url === origin + '/'))
    assert(graph.some((n) => n['@type'] === 'WebSite'))
    if (!home) assert(graph.some((n) => n['@type'] === 'BreadcrumbList'))
    if (en.startsWith('/services/')) assert(graph.some((n) => n['@type'] === 'Service' && n.url === url))
    if (en.startsWith('/work/')) assert.equal(entity['@type'], 'Article')
    if (home) {
      assert(page.includes('data-prerendered'))
      const markup = page.slice(page.indexOf('<body'))
      for (const link of urls) {
        const path = new URL(link).pathname
        if (path.startsWith('/ar/') === arabic && path !== en)
          assert(markup.includes('href="' + path + '"'), link)
      }
      for (const claim of [
        'Kashier',
        'Shopify',
        'Salla',
        'vertexPS',
        'Odoo',
        'Foodics',
        'klyxtech1@gmail.com',
      ])
        assert(markup.includes(claim))
    }
    for (const m of page.matchAll(/(?:href|src)="\/(assets|fonts|brand)\/([^"]+)"/g))
      assets.add(m[1] + '/' + m[2])
    const image = new URL(reference(page, 'meta property="og:image"', 'content'))
    assert.equal(image.origin, origin)
    assets.add(image.pathname.slice(1))
  }
  for (const file of assets) await access(resolve(directory, file))
} else {
  // Without a configured site URL, a build cannot accidentally claim a domain.
  assert.match(robots, /Disallow: \//)
  for (const path of ['index.html', 'ar.html']) assert.match(await read(path), /noindex,nofollow/)
}
for (const path of ['404.html', 'ar/404.html']) {
  const html = await read(path)
  assert.match(html, /noindex,nofollow/)
  assert.doesNotMatch(html, /rel="canonical"/)
}
for (const path of ['privacy', 'terms', 'ar/privacy', 'ar/terms']) {
  assert((await read('_redirects')).match(new RegExp('^/' + path + '/\\s+/' + path + '\\s+301$', 'm')))
  if (urls.length) assert(urls.some((url) => new URL(url).pathname === '/' + path))
}
console.log(
  'Verified',
  urls.length,
  'canonical documents,',
  assets.size,
  'local dependencies, legal redirects and preview protection',
)

// Verify format discovery, localized cross-links, headers and full-text coverage at build time.
const headers = await read('_headers')
if (urls.length) {
  const origin = new URL(urls[0]).origin
  const formats = new Set()
  const sources = new Map()
  for (const url of urls) {
    const path = new URL(url).pathname
    if (/\/(privacy|terms)$/.test(path)) continue
    const md = (path === '/' ? '/en' : path) + '.md'
    const html = await read((path === '/' ? 'index' : path.slice(1)) + '.html')
    assert(html.includes('rel="alternate" type="text/markdown" href="' + origin + md + '"'), md)
    formats.add(md)
    sources.set(md, path)
  }
  for (const base of ['', '/en', '/ar']) {
    for (const file of ['/llms.txt', '/llms-full.txt']) formats.add(base + file)
  }
  const contents = new Map()
  for (const f of formats) {
    const body = await read(f.slice(1))
    assert.equal(body.match(/^# /gm)?.length, 1, f)
    assert.doesNotMatch(body, /\uFFFD|<script|undefined|localhost|127\.0\.0\.1|file:\/\//i)
    if (f.startsWith('/ar') || f.startsWith('/llms')) assert.match(body, /[\u0600-\u06FF]/)
    const rule = headers.split('\n\n').find((entry) => entry.startsWith(f + '\n'))
    assert(
      rule?.includes('Content-Type: text/' + (f.endsWith('.md') ? 'markdown' : 'plain') + '; charset=utf-8'),
      f,
    )
    if (sources.has(f)) {
      const link = origin + sources.get(f)
      assert(body.includes('](' + link + ')') && rule.includes('<' + link + '>; rel="canonical"'), f)
    }
    for (const match of body.matchAll(/\]\(([^)]+)\)/g)) {
      const target = new URL(match[1])
      if (target.origin !== origin) continue
      const dest = target.pathname
      if (dest.startsWith('/assets/')) await access(resolve(directory, dest.slice(1)))
      else assert(formats.has(dest) || urls.includes(origin + dest), dest)
    }
    contents.set(f, body)
  }
  for (const [md, path] of sources) {
    const locale = path === '/ar' || path.startsWith('/ar/') ? '/ar' : '/en'
    const normalized = (s) => s.replace(/^#+ /gm, '')
    for (const base of ['', locale]) {
      assert(contents.get(base + '/llms.txt').includes('](' + origin + md + ')'), md)
      assert(normalized(contents.get(base + '/llms-full.txt')).includes(normalized(contents.get(md))), md)
    }
  }
  console.log(
    'Verified',
    formats.size,
    'discovery files, canonical links, language coverage and text headers',
  )
} else {
  assert.doesNotMatch(headers, /\/llms\.txt|\.md\n/)
  for (const f of ['llms.txt', 'llms-full.txt', 'en.md', 'ar.md'])
    await assert.rejects(access(resolve(directory, f)), { code: 'ENOENT' })
}
