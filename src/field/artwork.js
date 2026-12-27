import * as T from 'three'
import { cover, phone, rooms } from './media'
import { partners } from './partnerData'
import { work, stores, order } from './story'
import { serviceExplorerContent } from '../data/serviceExplorer'
import wordmark from '../../public/brand/klyx-wordmark-dark.svg?raw'

const black = '#13231e',
  white = '#fafaf5',
  green = '#87d6b3',
  gray = '#344940'
const glyphs = [
  'M3 3h7v7H3ZM14 14h7v7h-7ZM14 6h4v4M6 14v4h4',
  'M4 7h16l1 14H3L4 7M8 10V6a4 4 0 0 1 8 0v4',
  'M2 3h20v18H2ZM2 8h20M6 5.5h.1M9 5.5h.1M6 12h7M6 16h4',
  'M3 6h18v15H3ZM8 6V3h8v3M3 12h18M10 12v2h4v-2',
  'M2 21h20M5 21V5l14-3v19M9 8h1M14 8h1M9 12h1M14 12h1M11 21v-5h2v5',
  'M6 18 18 6M6 6h12v12',
]
const mark = [...new DOMParser().parseFromString(wordmark, 'image/svg+xml').querySelectorAll('path')].map(
  (p) => new Path2D(p.getAttribute('d')),
)
export const sheets = {
  project: [0, 0, 1056, 696],
  phones: Array.from({ length: 3 }, (_, i) => [1060 + 329 * i, 0, 324, 696]),
  keys: Array.from({ length: 6 }, (_, i) => [318 * (i % 3), 702 + 318 * Math.floor(i / 3), 314, 314]),
  packages: Array.from({ length: 4 }, (_, i) => [960, 702 + i * 159, 1084, 155]),
  build: Array.from({ length: 4 }, (_, i) => [i * 304, 1344, 300, 670]),
  // The three logo faces share the existing texture with the project brief.
  partners: partners.map((_, i) => [1634, 1344 + i * 187, 410, 170]),
  letter: [1216, 1344, 410, 275],
  cover: [1216, 1908, 828, 132],
}
export function artwork(wake) {
  const atlas = document.createElement('canvas')
  atlas.width = atlas.height = 2048
  const c = atlas.getContext('2d', { alpha: false })
  const texture = new T.CanvasTexture(atlas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 2
  const cache = new Map()
  const tiles = new Map()
  let revision = 0
  function refresh() {
    revision++
    wake()
  }
  document.fonts.ready.then(refresh)
  function pic(src, x, y, w, h, crop = false) {
    if (!cache.has(src)) {
      const image = new Image()
      image.decoding = 'async'
      image.onload = refresh
      image.onerror = () => {
        // The original capture stays available when a small derivative fails.
        const project = stores.find((p) => cover(p.id) === src || phone(p.id) === src)
        const original = project
          ? cover(project.id) === src
            ? project.cover.src
            : project.homepage
          : src === rooms('ar')
            ? work[0].screens.ar[0][0]
            : src === rooms('en')
              ? work[0].screens.en[0][0]
              : null
        image.onerror = null
        if (original) image.src = original
        else refresh()
      }
      image.src = src
      cache.set(src, image)
    }
    const img = cache.get(src)
    if (!img.naturalWidth) return
    if (!crop) {
      c.drawImage(img, x, y, w, h)
      return
    }
    const s = Math.max(w / img.width, h / img.height)
    c.save()
    c.beginPath()
    c.rect(x, y, w, h)
    c.clip()
    c.drawImage(
      img,
      x + (w - img.width * s) * 0.5,
      y + (h - img.height * s) * 0.28,
      img.width * s,
      img.height * s,
    )
    c.restore()
  }
  function box(x, y, w, h, fill, r = 0) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fillStyle = fill
    c.fill()
  }
  function type(t, x, y, size, color, limit, align = 'left') {
    c.textAlign = align
    c.fillStyle = color
    c.font = '600 ' + size + 'px "IBM Plex Sans Arabic","IBM Plex Sans",sans-serif'
    c.fillText(t, x, y, limit)
  }
  function logo(x, y, width, color) {
    c.save()
    c.translate(x, y)
    c.scale(width / 620, width / 620)
    c.fillStyle = color
    mark.forEach((m) => c.fill(m))
    c.restore()
  }
  function tile([x, y, w, h], bg, draw) {
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    box(0, 0, w, h, bg)
    draw(w, h)
    c.restore()
  }
  function update(state, from, to, progress) {
    const { language, project, slide, service, tier, category } = state
    let changed = false
    // Only repaint the visible faces and the incoming object. A pure camera turn
    // neither redraws this canvas nor uploads another 2048px texture.
    function paint(name, selection, draw) {
      if (name !== from && (name !== to || !progress)) return
      const key = language + ':' + selection + ':' + revision
      if (tiles.get(name) === key) return
      tiles.set(name, key)
      draw()
      changed = true
    }
    const ar = language === 'ar'
    paint('work', project, () => {
      const p = work[project]
      tile(sheets.project, black, (w, h) => {
        box(4, 4, w - 8, h - 8, '#eef2e9', 25)
        for (let i = 0; i < 3; i++) box(31 + i * 25, 32, 14, 14, i === 0 ? '#217356' : '#a6b7ae', 7)
        type(p.name, 528, 52, 36, black, 610, 'center')
        logo(905, 22, 116, black)
        if (p.screens) pic(rooms(language), 13, 79, w - 26, h - 92)
        else {
          pic(p.wideCover?.src || cover(p.id), 13, 79, w - 26, h - 92, true)
          box(693, 99, 285, 568, black, 28)
          pic(phone(p.id), 703, 109, 265, 548)
        }
      })
    })
    paint('reel', slide, () => {
      sheets.phones.forEach((rect, i) =>
        tile(rect, black, (w, h) => {
          const item = stores[(slide + i - 1 + stores.length) % stores.length]
          box(7, 8, w - 14, h - 16, white, 20)
          pic(phone(item.id), 9, 10, w - 18, h - 20)
          box(124, 13, 76, 12, black, 8)
        }),
      )
    })
    paint('services', service, () => {
      sheets.keys.forEach((rect, i) => {
        const fg = i === 5 ? white : black
        tile(rect, i === 5 ? black : i === service ? green : white, () => {
          const names = ar
            ? ['أنظمة', 'متاجر', 'صفحات', 'أعمال', 'شركات', 'الباقات']
            : ['Systems', 'Commerce', 'Landing', 'Portfolio', 'Corporate', 'Packages']
          type(i === 5 ? 'GO' : '0' + (i + 1), 28, 51, 28, fg, 85)
          type(names[i], 157, 269, 39, fg, 274, 'center')
          c.translate(94, 74)
          c.scale(5.25, 5.25)
          c.lineCap = c.lineJoin = 'round'
          c.strokeStyle = fg
          c.lineWidth = 1.6
          c.stroke(new Path2D(glyphs[i]))
        })
      })
    })
    paint('builds', category + '-' + tier, () => {
      const items = serviceExplorerContent[language].categories[order[category]].packages
      items.forEach((item, i) =>
        tile(sheets.packages[i], tier === i ? green : black, (w) => {
          const fg = tier === i ? black : white
          type('0' + (i + 1), ar ? w - 51 : 51, 94, 44, fg, 70, ar ? 'right' : 'left')
          type(item.name, ar ? w - 158 : 158, 98, 56, fg, w - 314, ar ? 'right' : 'left')
          const x = ar ? 77 : w - 77
          c.strokeStyle = fg
          c.lineWidth = 6
          c.lineCap = 'round'
          c.beginPath()
          if (i === tier) {
            c.moveTo(x - 20, 77)
            c.lineTo(x - 6, 93)
            c.lineTo(x + 22, 61)
          } else {
            c.moveTo(x - 19, 77)
            c.lineTo(x + 19, 77)
            c.moveTo(x, 58)
            c.lineTo(x, 96)
          }
          c.stroke()
        }),
      )
    })
    paint('how-we-work', 0, () => {
      sheets.build.forEach((rect, i) =>
        tile(rect, black, (w, h) => {
          if (i === 3) {
            pic(phone(stores[0].id), 9, 12, w - 18, h - 24)
            box(114, 14, 72, 13, black, 8)
          }
          if (i === 0) {
            box(6, 6, w - 12, h - 12, gray, 16)
            logo(44, 290, 212, white)
            for (const x of [36, 96]) box(x, 38, 48, 48, black, 24)
          }
          if (i === 1) {
            box(5, 5, w - 10, h - 10, '#26634e', 16)
            for (let j = 0; j < 13; j++) {
              box(25 + j * 12, 55, 6, 184, '#baceaf', 2)
              box(207, 46 + j * 16, 63, 5, '#baceaf', 2)
            }
            box(28, 89, 160, 129, black, 12)
            box(29, 271, 242, 338, '#11241d', 18)
            logo(60, 407, 180, white)
          }
          if (i === 2) {
            box(6, 6, w - 12, h - 12, white, 17)
            logo(93, 28, 114, black)
            box(21, 97, 258, 295, '#98b4a8', 9)
            box(21, 422, 168, 13, gray, 4)
            box(21, 450, 230, 8, gray, 3)
            box(21, 501, 122, 135, '#b4c8b6', 7)
            box(157, 501, 122, 135, '#a1b2b0', 7)
          }
        }),
      )
    })
    paint('partners', 0, () => {
      partners.forEach(({ logo: src, name, width, ratio, upcoming }, i) => {
        tile(sheets.partners[i], white, (w, h) => {
          const height = width / ratio
          pic(src, (w - width) / 2, (h - height) / 2 - (upcoming ? 14 : 0), width, height)
          if (!cache.get(src).naturalWidth)
            type(name, w / 2, h / 2 - (upcoming ? 14 : 0), 38, black, w - 36, 'center')
          if (upcoming) type(ar ? 'قريبًا' : 'UPCOMING', w / 2, 139, 21, gray, 220, 'center')
        })
      })
    })
    paint('contact', 0, () => {
      tile(sheets.letter, '#e9eee4', (w, h) => {
        c.scale(w / 828, h / 556)
        logo(48, 51, 237, black)
        type(ar ? 'ملخص المشروع' : 'Project brief', 414, 251, 75, black, 690, 'center')
        box(74, 320, 655, 10, gray, 5)
        box(74, 363, 470, 10, gray, 5)
        box(74, 406, 575, 10, gray, 5)
      })
      tile(sheets.cover, '#84c6a9', () => logo(282, 25, 264, black))
    })
    if (changed) texture.needsUpdate = true
  }
  return {
    texture,
    update,
    dispose() {
      cache.forEach((img) => {
        img.onload = img.onerror = null
      })
      texture.dispose()
    },
  }
}
