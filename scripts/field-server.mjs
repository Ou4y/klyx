// Read-only loopback review server for generated files. Mirrors this site's extensionless
// HTML, redirects, security headers and nearest 404. No production credentials or analytics.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'

if (!process.argv[2]) throw new Error('Pass the folder printed by npm run candidate')
const root = resolve(process.argv[2])
const port = Number(process.argv[3] || 5278)
const read = (file) => readFile(resolve(root, file), 'utf8')
if (!(await read('index.html')).includes('data-prerendered')) throw new Error('Expected a KLYX candidate')
const groups = new Map()
let group
for (const line of (await read('_headers')).split('\n')) {
  if (!line.trim() || line.startsWith('#')) continue
  if (line.startsWith('/')) {
    group = {}
    groups.set(line, group)
  } else {
    const i = line.indexOf(':')
    if (i > 0) group[line.slice(0, i).trim()] = line.slice(i + 1).trim()
  }
}
const redirects = new Map(
  (await read('_redirects'))
    .split('\n')
    .filter((t) => t.startsWith('/'))
    .map((t) => {
      const [src, dest, code] = t.trim().split(/\s+/)
      return [src, { dest, code: Number(code) }]
    }),
)
const types = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.md': 'text/markdown',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
}
const exists = async (f) => (await stat(f).catch(() => null))?.isFile()
createServer(async (req, res) => {
  try {
    if (!['HEAD', 'GET'].includes(req.method)) {
      res.writeHead(405).end()
      return
    }
    const { pathname, search } = new URL(req.url, 'http://127.0.0.1')
    const path = decodeURIComponent(pathname)
    const redirect = redirects.get(path)
    const local = resolve(root, '.' + path)
    if (local !== root && !local.startsWith(root + sep)) throw new Error('Invalid path')
    if (redirect) {
      res.writeHead(redirect.code, { Location: redirect.dest + search }).end()
      return
    }
    if (path !== '/' && (path.endsWith('/') || path.endsWith('.html')) && !path.startsWith('//')) {
      const dest = path.replace(/(?:\/index)?\.html$|\/$/, '') || '/'
      if (dest === '/' || (await exists(resolve(root, '.' + dest + '.html')))) {
        res.writeHead(301, { Location: dest + search }).end()
        return
      }
    }
    let file = path === '/' ? resolve(root, 'index.html') : local
    if (!extname(file)) file += '.html'
    let status = 200
    if (!types[extname(file)] || !(await exists(file)) || path === '/404' || path === '/ar/404') {
      status = 404
      file = resolve(root, path.startsWith('/ar/') ? 'ar/404.html' : '404.html')
    }
    const data = await readFile(file)
    const headers = { 'Cache-Control': 'no-cache, must-revalidate' }
    for (const [route, values] of groups) {
      if (route === path || (route.endsWith('*') && path.startsWith(route.slice(0, -1))))
        Object.assign(headers, values)
    }
    // WebKit upgrades even same-origin HTTP loopback resources. The shipped _headers
    // still requires HTTPS. Only this loopback server omits the upgrade directive.
    const policy = 'Content-Security-Policy'
    if (headers[policy]) headers[policy] = headers[policy].replace(/;\s*upgrade-insecure-requests\b/, '')
    const mime = types[extname(file)]
    res.writeHead(status, {
      ...headers,
      'Content-Type': mime + (mime.startsWith('text/') ? '; charset=utf-8' : ''),
      'Content-Length': data.length,
    })
    res.end(req.method === 'HEAD' ? undefined : data)
  } catch {
    res.writeHead(400).end()
  }
}).listen(port, '127.0.0.1', () => console.log('Review at http://127.0.0.1:' + port + '/'))
