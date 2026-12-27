// Build into an isolated directory before verification and publication.
import { markdownPath, writeMarkdown } from './field-markdown.mjs'
import { build, loadEnv } from 'vite'
import { createHash } from 'node:crypto'
import { appendFile, copyFile, cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'

const dir = resolve(process.argv[2] || tmpdir())
if (dir === process.cwd() || dir.startsWith(process.cwd() + sep))
  throw new Error('Use a private directory outside the site')
await mkdir(dir, { recursive: true })
const out = await mkdtemp(resolve(dir, 'KLYX-'))
const env = loadEnv('production', process.cwd(), 'VITE_')
const configured = (process.env.VITE_SITE_URL ?? env.VITE_SITE_URL ?? '').trim()
if (configured && !/^https:\/\/[a-z0-9.-]+\/?$/i.test(configured)) throw new Error('Expected an HTTPS origin')
const origin = configured.replace(/\/$/, '')
const tmp = await mkdtemp(resolve('node_modules', '.field-render-'))
const options = { outDir: out, emptyOutDir: false, copyPublicDir: false, cssTarget: 'esnext' }
const escape = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const css = async (name) => {
  const source = await readFile('src/field/pages/' + name + '.css', 'utf8')
  const hash = createHash('sha256').update(source).digest('hex').slice(0, 10)
  const file = '/assets/' + name + '-' + hash + '.css'
  await writeFile(out + file, source)
  return '<link rel="stylesheet" href="' + file + '">'
}

try {
  const client = await build({
    build: { ...options, write: false, rolldownOptions: { input: 'field.html' } },
  })
  for (const asset of client.output) {
    if (asset.fileName === 'field.html') continue
    const file = resolve(out, asset.fileName)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, asset.type === 'chunk' ? asset.code : asset.source)
  }
  const shell = client.output.find((f) => f.fileName === 'field.html').source
  if (!shell.includes('noindex,nofollow')) throw new Error('Missing source preview protection')
  const assets = shell.match(/<(?:link|script) [^>]*?(?:href|src)="\/assets\/[^"]+"[^>]*>(?:<\/script>)?/g)
  if (!assets?.some((t) => t.startsWith('<script'))) throw new Error('Entry bundle missing')
  const server = await build({
    build: {
      ...options,
      outDir: tmp,
      ssr: 'src/field/pages/render.jsx',
      ssrEmitAssets: true,
      minify: false,
      write: false,
      rolldownOptions: { output: { codeSplitting: false } },
    },
  })
  const entry = server.output.find((f) => f.type === 'chunk' && f.isEntry)
  const moduleFile = resolve(tmp, 'render.mjs')
  await writeFile(moduleFile, entry.code)
  const { renderPages } = await import(pathToFileURL(moduleFile))
  const pages = renderPages(origin)
  // The server-only service illustrations are content hashed by the same Vite pipeline.
  for (const file of server.output) {
    if (file.type !== 'asset' || !pages.some((p) => p.html.includes('/' + file.fileName))) continue
    await mkdir(dirname(resolve(out, file.fileName)), { recursive: true })
    await writeFile(resolve(out, file.fileName), file.source)
  }
  for (const folder of ['brand', 'fonts'])
    await cp('public/' + folder, resolve(out, folder), { recursive: true })
  for (const file of ['_headers', 'fallback.css']) await copyFile('public/' + file, resolve(out, file))
  const share = {}
  for (const language of ['en', 'ar']) {
    const image = await readFile('src/field/pages/share/' + language + '.jpg')
    const hash = createHash('sha256').update(image).digest('hex').slice(0, 10)
    share[language] = '/assets/klyx-' + language + '-' + hash + '.jpg'
    await writeFile(out + share[language], image)
  }
  const docStyles = await css('document')
  const homeStyles = await css('static')
  await appendFile(resolve(out, '_headers'), await writeMarkdown(pages, origin, out))
  const paths = []
  for (const p of pages) {
    const ar = p.language === 'ar'
    const index = origin && !p.error
    const url = origin + p.path
    const meta = [
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta name="theme-color" content="#edeee8">',
      '<title>' + escape(p.title) + '</title>',
      '<meta name="description" content="' + escape(p.description) + '">',
      '<meta property="og:site_name" content="KLYX">',
      '<meta property="og:locale" content="' + (ar ? 'ar_EG' : 'en_EG') + '">',
      '<meta property="og:type" content="' + (p.kind === 'case' ? 'article' : 'website') + '">',
      '<meta property="og:title" content="' + escape(p.title) + '">',
      '<meta property="og:description" content="' + escape(p.description) + '">',
      '<link rel="icon" href="/brand/klyx-k-dark.svg">',
      '<link rel="preload" href="/fonts/IBMPlexSans-Variable-subset.woff2" as="font" type="font/woff2" crossorigin>',
    ]
    if (p.hero) {
      const preload = (media, url) =>
        '<link rel="preload" as="image" fetchpriority="high" media="' + media + '" href="' + url + '">'
      meta.push(preload(p.hero.query, p.hero.mobile), preload('not all and ' + p.hero.query, p.hero.desktop))
    }
    if (ar)
      meta.push(
        '<link rel="preload" href="/fonts/IBMPlexSansArabic-SemiBold.woff2" as="font" type="font/woff2" crossorigin>',
      )
    if (index) {
      paths.push(url)
      if (p.kind !== 'legal') {
        meta.push('<link rel="alternate" type="text/markdown" href="' + origin + markdownPath(p.path) + '">')
        if (p.home) meta.push('<link rel="help" type="text/plain" href="/llms.txt" title="KLYX">')
      }
      meta.push(
        '<meta name="twitter:card" content="summary_large_image">',
        '<meta property="og:image" content="' + origin + share[p.language] + '">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        '<meta property="og:image:alt" content="' +
          escape(
            ar ? 'KLYX في القاهرة · مواقع وبرمجيات وأنظمة' : 'KLYX in Cairo · Websites, software and systems',
          ) +
          '">',
      )
      meta.push('<link rel="canonical" href="' + url + '">', '<meta property="og:url" content="' + url + '">')
      for (const lang of ['en', 'ar', 'x-default'])
        meta.push(
          '<link rel="alternate" hreflang="' +
            lang +
            '" href="' +
            origin +
            p.paths[lang === 'ar' ? 'ar' : 'en'] +
            '">',
        )
      meta.push(
        '<script type="application/ld+json">' +
          JSON.stringify(p.graph).replaceAll('<', '\\u003c') +
          '</script>',
      )
    } else meta.push('<meta name="robots" content="noindex,nofollow">')
    if (p.home) {
      const styles = assets.filter((tag) => tag.startsWith('<link'))
      const scripts = assets.filter((tag) => tag.startsWith('<script'))
      meta.push('<link rel="stylesheet" href="/fallback.css">', ...styles, homeStyles, ...scripts)
    } else meta.push(docStyles)
    const html =
      '<!doctype html>\n<html lang="' +
      p.language +
      '" dir="' +
      (ar ? 'rtl' : 'ltr') +
      '"><head>\n' +
      meta.join('\n') +
      '\n</head><body><a class="skip-link" href="#main-content">' +
      (ar ? 'انتقل إلى المحتوى الرئيسي' : 'Skip to main content') +
      '</a>' +
      (p.home ? '<div id="root" data-prerendered>' + p.html + '</div>' : p.html) +
      '</body></html>\n'
    const dest = out + (p.path === '/' ? '/index' : p.path) + '.html'
    await mkdir(dirname(dest), { recursive: true })
    await writeFile(dest, html)
  }
  if (new Set(paths).size !== paths.length) throw new Error('Duplicate sitemap path')
  const sitemap =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map((url) => '  <url><loc>' + escape(url) + '</loc></url>').join('\n') +
    '\n</urlset>\n'
  // Mirror the existing KLYX training and crawler preferences in the local artifact.
  const blocked = [
    'Amazonbot',
    'Applebot-Extended',
    'Bytespider',
    'CCBot',
    'ClaudeBot',
    'Diffbot',
    'Google-Extended',
    'GPTBot',
    'omgili',
    'anthropic-ai',
    'Claude-Web',
    'cohere-ai',
    'MistralAI-Training',
    'meta-externalagent',
    'GoogleOther',
    'Baiduspider',
    'PetalBot',
    'AwarioSmartBot',
    'AwarioRssBot',
    'Google-CloudVertexBot',
    'QualifiedBot',
    'Cotoyogi',
    'ICC-Crawler',
    'atlassian-bot',
    'FishBot',
    'BorderxBot',
    'NavuBot',
    'SemrushBot-SWA',
    'WARDBot',
    'magpie-crawler',
    'KimiBot',
    'CitibotSiteCrawler',
  ]
  const robots = origin
    ? 'User-agent: *\nContent-Signal: search=yes,ai-train=no,use=reference\nAllow: /\n\n' +
      blocked.map((n) => 'User-agent: ' + n).join('\n') +
      '\nDisallow: /\n\nSitemap: ' +
      origin +
      '/sitemap.xml\n'
    : 'User-agent: *\nDisallow: /\n'
  await writeFile(resolve(out, 'robots.txt'), robots)
  await writeFile(resolve(out, 'sitemap.xml'), sitemap)
  await writeFile(
    resolve(out, '_redirects'),
    (await readFile('public/_redirects', 'utf8')) +
      '/ar/privacy/  /ar/privacy  301\n/ar/terms/  /ar/terms  301\n',
  )
  console.log('Public pages', paths.length, '· documents', pages.length)
  console.log('Local candidate', out)
} finally {
  await rm(tmp, { force: true, recursive: true })
}
