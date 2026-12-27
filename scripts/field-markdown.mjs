// Read the public server-rendered content, so a copy change reaches every format together.
import { parseFragment } from 'parse5'
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'

const languages = ['en', 'ar']
const attr = (node, key) => node.attrs?.find((a) => a.name === key)?.value
const text = (node) => {
  if (node.nodeName === '#text') return node.value
  if (['svg', 'script', 'style'].includes(node.tagName)) return ''
  return (node.childNodes || []).map(text).join('')
}
function* walk(node) {
  yield node
  for (const child of node.childNodes || []) yield* walk(child)
}
const all = (node, tag) => [...walk(node)].filter((item) => item.tagName === tag)
const cls = (node, name) => [...walk(node)].find((item) => attr(item, 'class')?.split(' ').includes(name))
const clean = (s) =>
  s
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/([\\[\]*_`<>])/g, '\\$1')
const copy = (node) => clean(text(node))
const link = (name, url) => '[' + name + '](' + url + ')'
const format = (lines) => lines.filter(Boolean).join('\n\n') + '\n'
const list = (items) => items.map((s) => '- ' + s).join('\n')
export const markdownPath = (path) => (path === '/' ? '/en' : path) + '.md'

function documentBody(root, origin) {
  const lines = []
  function add(node, inDetails = false) {
    const tag = node.tagName
    if (['nav', 'svg', 'script', 'style'].includes(tag)) return
    if (['h2', 'h3', 'summary'].includes(tag)) {
      const depth = tag === 'summary' ? 3 : Number(tag.slice(1)) + Number(inDetails)
      lines.push('#'.repeat(depth) + ' ' + copy(node))
    } else if (tag === 'p') lines.push(copy(node))
    else if (tag === 'ul') lines.push(list(all(node, 'li').map(copy)))
    else if (tag === 'figcaption') {
      const src = attr(all(node.parentNode, 'img')[0], 'src')
      lines.push(link(copy(node), new URL(src, origin).href))
    } else if (tag === 'a' && attr(node, 'class') === 'doc-text-link') {
      lines.push(link(copy(node), new URL(attr(node, 'href'), origin).href))
    } else {
      for (const child of node.childNodes || []) add(child, inDetails || tag === 'details')
    }
  }
  add(all(root, 'main')[0])
  return lines
}

export async function writeMarkdown(pages, origin, out) {
  if (!origin) return ''
  const docs = pages
    .filter((p) => ['home', 'service', 'case'].includes(p.kind))
    .map((p) => {
      const root = parseFragment(p.html)
      return { ...p, root, name: p.home ? 'KLYX' : copy(all(root, 'h1')[0]), md: markdownPath(p.path) }
    })
  const files = new Map()
  const sections = {}
  for (const lang of languages) {
    const ar = lang === 'ar'
    const local = docs.filter((p) => p.language === lang)
    const home = local.find((p) => p.home)
    const org = home.graph['@graph'].find((n) => n['@type'] === 'Organization')
    const base = origin + home.path
    const homeTitle = clean(home.title.replace(' | ', ' · '))
    const services = ar ? 'الخدمات' : 'Services'
    const cases = ar ? 'دراسات الحالة' : 'Case studies'
    const directory = (kind, details) =>
      list(
        local
          .filter((p) => p.kind === kind)
          .map((p) => {
            const title = p.kind === 'case' ? ' — ' + copy(all(p.root, 'h2')[0]) : ''
            const entry = link(p.name, origin + p.md) + title
            if (!details) return entry
            return (
              entry +
              ' — ' +
              clean(p.description) +
              ' · ' +
              link(ar ? 'صفحة الموقع' : 'Web page', origin + p.path)
            )
          }),
      )
    const links = [
      '## ' + (ar ? 'العربية' : 'English'),
      link(homeTitle, base) +
        ' · ' +
        link(ar ? 'نبذة عن الاستوديو' : 'Studio profile', origin + home.md) +
        ' · ' +
        link(ar ? 'النص الكامل' : 'Full text', origin + '/' + lang + '/llms-full.txt'),
      '## ' + services,
      directory('service', false),
      '## ' + cases,
      directory('case', false),
    ]
    const index = ['# ' + homeTitle, '> ' + clean(home.description), ...links.slice(1)]
    const profile = [
      clean(home.description),
      copy(all(cls(home.root, 'field-intro'), 'p')[0]),
      '## ' + services,
      directory('service', true),
      '## ' + cases,
      directory('case', true),
      '## ' + copy(all(cls(home.root, 'platforms'), 'h2')[0]),
      ...all(cls(home.root, 'platforms'), 'p').map(copy),
      '## ' + copy(all(cls(home.root, 'process-steps'), 'h2')[0]),
      ...all(cls(home.root, 'steps-dial'), 'button').map(
        (n) => '**' + copy(all(n, 'strong')[0]) + '** — ' + copy(all(n, 'small')[0]),
      ),
      '## ' + copy(all(cls(home.root, 'questions'), 'h2')[0]),
      ...all(cls(home.root, 'answers'), 'article').flatMap((n) => [
        '### ' + copy(all(n, 'span').at(-1)),
        copy(all(n, 'p')[0]),
      ]),
      '## ' + (ar ? 'تواصل مع KLYX' : 'Contact KLYX'),
      '### ' + clean(home.contact.checklistTitle),
      list(home.contact.checklist.map(clean)),
      list([
        link(clean(home.contact.whatsapp), home.whatsappUrl),
        link(org.email, 'mailto:' + org.email),
        link(org.telephone, 'tel:' + org.telephone),
        ...org.sameAs.map((url) => link(new URL(url).hostname.replace(/^www\./, ''), url)),
      ]),
      ...pages
        .filter((p) => p.kind === 'legal' && p.language === lang)
        .map((p) => link(clean(p.title), origin + p.path)),
    ]
    const full = []
    for (const p of local) {
      const title = p.home ? homeTitle : p.name + ' · KLYX'
      const alt = markdownPath(p.paths[ar ? 'en' : 'ar'])
      const body = format([
        '# ' + title,
        link(ar ? 'المصدر' : 'Source', origin + p.path) +
          ' · ' +
          link(ar ? 'English' : 'العربية', origin + alt),
        ...(p.home ? profile : documentBody(p.root, origin)),
        !p.home && link(ar ? 'تواصل مع KLYX' : 'Contact KLYX', base + '#contact'),
      ])
      files.set(p.md, body)
      full.push(body)
    }
    const merged = full.map((body, i) => (i ? body.replace(/^(#+) /gm, '#$1 ') : body))
    sections[lang] = { links: format(links), index: format(index), full: merged.join('\n---\n\n') }
    files.set('/' + lang + '/llms.txt', sections[lang].index)
    files.set('/' + lang + '/llms-full.txt', sections[lang].full)
  }
  for (const [path, key] of [
    ['/llms.txt', 'index'],
    ['/llms-full.txt', 'full'],
  ]) {
    const intro = format([
      '# KLYX',
      '> ' +
        docs
          .filter((p) => p.home)
          .map((p) => clean(p.description))
          .join('\n>\n> '),
      link('English', origin + '/en' + path) +
        ' · ' +
        link('العربية', origin + '/ar' + path) +
        (key === 'index' ? ' · ' + link('Full text / النص الكامل', origin + '/llms-full.txt') : ''),
    ])
    files.set(
      path,
      intro +
        '\n' +
        languages
          .map((lang) =>
            key === 'index' ? sections[lang].links : sections[lang].full.replace(/^(#+) /gm, '#$1 '),
          )
          .join('\n---\n\n'),
    )
  }
  const rules = []
  for (const [path, content] of files) {
    await mkdir(dirname(out + path), { recursive: true })
    await writeFile(out + path, content)
    const doc = docs.find((p) => p.md === path)
    const headers = [
      path,
      '  Content-Type: ' + (doc ? 'text/markdown' : 'text/plain') + '; charset=utf-8',
      '  Cache-Control: no-cache, must-revalidate',
    ]
    if (doc) headers.push('  Link: <' + origin + doc.path + '>; rel="canonical"')
    rules.push(headers.join('\n'))
  }
  return '\n' + rules.join('\n\n') + '\n'
}
