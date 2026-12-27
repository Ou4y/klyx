// Bundle a portable, offline preview without adding an entry to the published site.
import { build } from 'vite'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { tmpdir } from 'node:os'

const dir = resolve(process.argv[2] || tmpdir(), 'KLYX Continuum')
const result = await build({
  base: '/',
  build: {
    write: false,
    // Keep the bilingual preview’s logical CSS properties intact on modern browsers.
    cssTarget: 'esnext',
    cssMinify: false,
    modulePreload: false,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    rolldownOptions: { input: 'field.html', output: { codeSplitting: false } },
    chunkSizeWarningLimit: 12000,
  },
})
const output = result.output
const file = (name) => output.find((f) => f.fileName.endsWith(name))
const chunks = output.filter((f) => f.type === 'chunk')
if (
  chunks.length !== 1 ||
  chunks[0].imports.length ||
  chunks[0].dynamicImports.some((name) => name !== chunks[0].fileName)
)
  throw new Error('Portable preview must be self-contained')
const [chunk] = chunks
let html = file('field.html').source
const css = (await readFile('public/fallback.css', 'utf8')) + '\n' + file('.css').source
html = html
  .replace(/<link [^>]*rel="stylesheet"[^>]*>/g, '')
  .replace(/<link [^>]*rel="preload"[^>]*>/g, '')
  .replace(/<script [^>]*><\/script>/g, '')
  .replace('</head>', () => '<style>' + css + '</style>\n</head>')
  .replace(
    '</body>',
    () => '<script type="module">' + chunk.code.replace(/<\/script/gi, '<\\/script') + '</script>\n</body>',
  )
for (const [path, folder, name] of [
  ...html.matchAll(/(?:[.]*\/)(fonts|brand)\/([a-zA-Z0-9.-]+\.(?:woff2|svg))/g),
]) {
  const data = await readFile('public/' + folder + '/' + name, 'base64')
  const mime = folder === 'fonts' ? 'font/woff2' : 'image/svg+xml'
  html = html.replaceAll(path, 'data:' + mime + ';base64,' + data)
}
const licenses = [
  'node_modules/three/LICENSE',
  'node_modules/react/LICENSE',
  'node_modules/react-dom/LICENSE',
  'public/fonts/OFL-IBM-Plex-Sans.txt',
  'public/fonts/OFL-IBM-Plex-Mono.txt',
  'public/fonts/OFL-IBMPlexSansArabic.txt',
]
const notices = await Promise.all(licenses.map(async (path) => path + '\n' + (await readFile(path, 'utf8'))))
html += '\n<!--\n' + notices.join('\n').replaceAll('--', '- -') + '\n-->'
await mkdir(dir, { recursive: true })
await writeFile(resolve(dir, 'KLYX.html'), html)
console.log('Saved to', dir)
