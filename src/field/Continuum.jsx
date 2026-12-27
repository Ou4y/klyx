import { useEffect, useRef, useState } from 'react'
import { partners } from './partnerData'
import { cover, phone, rooms } from './media'
import { hero } from './hero'
import { sequence, work, stores } from './story'
import { useLocale } from '../i18n/locale-context'
import { Icon } from '../components/Icon'

const stills = import.meta.glob(['./stills/*.webp', './pages/plates/*.webp'], {
  eager: true,
  import: 'default',
})

// Images are requested only on the flat path. Each file comes from the matching live pose.
function flatView(kind, state) {
  const { language, project, slide, partner, faq } = state
  if (kind === 'top') return null
  if (kind === 'work') return project === 0 ? rooms(language) : cover(work[project].id)
  if (kind === 'reel') return phone(stores[slide].id)
  if (kind === 'services') {
    const id = lookup('.key-list h3 button', state.service).getAttribute('aria-controls').slice(4)
    return stills['./pages/plates/' + language + '-' + id + '.webp']
  }
  if (kind === 'builds')
    return lookup('.cartridge[aria-pressed="true"] .cassette-face span:nth-child(2)')?.textContent
  if (kind === 'faq' && faq) return String(faq).padStart(2, '0')
  const locale = kind === 'partners' || kind === 'contact' ? language : 'en'
  return stills['./stills/' + locale + '-' + kind + '-' + (kind === 'partners' ? partner : 0) + '.webp']
}

const colors = [
  [237, 238, 232],
  [228, 235, 225],
  [199, 221, 211],
  [221, 232, 218],
  [183, 205, 181],
  [213, 226, 215],
  [237, 238, 232],
  [209, 226, 220],
  [139, 194, 171],
  [24, 37, 32],
]
const clamp = (v) => Math.min(1, Math.max(0, v))
const lookup = (selector, i = 0) => document.querySelectorAll(selector)[i]
const data = (id) => Number(document.getElementById(id)?.dataset.choice) || 0
function command(kind, key = 0) {
  switch (kind) {
    case 'work':
      return lookup('#work [data-project]', data('work'))
    case 'reel':
      return key === 1
        ? lookup('.reel-story .solid')
        : lookup('.reel-nav button', (data('reel') + key - 1 + stores.length) % stores.length)
    case 'partners':
      return lookup('.partner-list button', key)
    case 'services':
      return key === 5 ? lookup('.key-list .key-details:not([hidden]) a') : lookup('.key-list h3 button', key)
    case 'builds':
      return lookup('.cartridge', key)
    case 'how-we-work':
      return lookup('.steps-dial button', (data('how-we-work') + 1) % 3)
    case 'faq':
      return (
        lookup('.answer button[aria-expanded=true]') ||
        lookup('.answer button', 0) ||
        lookup('.answers .disclose')
      )
    case 'contact':
      return lookup('.invite .solid')
    case 'signature':
      return lookup('.footer-stamp')
  }
}
function cycle(kind, step) {
  const index = data(kind)
  if (kind === 'partners') command(kind, (index + step + partners.length) % partners.length)?.click()
  if (kind === 'reel') command(kind, step + 1)?.click()
  if (kind === 'work') {
    const elem = lookup('#work [data-project]', (index + work.length + step) % work.length)
    elem?.focus({ preventScroll: true })
  }
}
function getProps() {
  const timeline = lookup('.timeline')
  return {
    language: document.documentElement.lang,
    project: data('work'),
    slide: data('reel'),
    partner: data('partners'),
    service: data('services'),
    tier: data('builds'),
    category: Number(lookup('#builds').dataset.category),
    faq: data('faq'),
    assembly: Number(timeline.dataset.assembly ?? data('how-we-work')),
  }
}
const prompts = {
  en: [
    'Drag to rotate',
    'Open project',
    'View case study',
    'Select a partner',
    'Choose a service',
    'Select a package',
    'Next step',
    'Explore questions',
    'Start a project',
    'Back to top',
  ],
  ar: [
    'اسحب للتدوير',
    'اعرض المشروع',
    'اعرض المشروع',
    'اختر شريكًا',
    'اختر الخدمة',
    'اختر الباقة',
    'الخطوة التالية',
    'تصفّح الأسئلة',
    'ابدأ مشروعك',
    'العودة للأعلى',
  ],
}
export function Continuum({ form, frozen }) {
  const canvas = useRef()
  const update = useRef()
  const { language } = useLocale()
  const [current, setCurrent] = useState(0)
  const [fail, setFail] = useState(false)
  const [fallback, setFallback] = useState(null)
  useEffect(() => update.current?.(form, frozen), [form, frozen])
  useEffect(() => {
    const el = canvas.current
    const container = el.parentElement
    const reduce = matchMedia('(prefers-reduced-motion:reduce)')
    const mobile = matchMedia('(max-width:740px)')
    const abort = new AbortController()
    const listen = (node, type, cb) =>
      node.addEventListener(type, cb, { signal: abort.signal, passive: type !== 'keydown' })
    let ctx
    try {
      ctx = el.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
    } catch {
      // Some devices throw instead of returning null when hardware acceleration is disabled.
    }
    let renderer,
      stopped = false,
      ready = false,
      paintedPose,
      lastWidth,
      frame = 0,
      previous = 0,
      clock = 0,
      disposed = false,
      paused = document.documentElement.classList.contains('modal-open'),
      selected = 0
    let angle = 0,
      turn = 0,
      aimX = 0,
      aimY = 0,
      x = 0,
      y = 0,
      grip,
      idx = 0
    let state,
      pose = 0,
      target = 0,
      dirty = true,
      layout = true,
      offsets,
      visualHeight
    const stage = lookup('.form-drag')
    const controls = lookup('.form-controls')
    const footer = lookup('.footer-inner')
    const invite = lookup('.invite')
    const rail = lookup('.reading-rail')
    const header = lookup('.field-header')
    const main = lookup('main')
    const root = document.documentElement
    function request() {
      if (!frame && !disposed && !paused && !document.hidden) frame = requestAnimationFrame(draw)
    }
    const invalidate = () => {
      dirty = true
      layout = true
      request()
    }
    function degrade() {
      if (disposed) return
      renderer?.dispose()
      renderer = null
      container.removeAttribute('data-ready')
      setFail(true)
      root.classList.add('flat')
      invalidate()
    }
    if (ctx) {
      import('./renderer')
        .then(async ({ createRenderer }) => {
          // Allow input and document paint between module evaluation and GPU setup.
          if (window.scheduler?.yield) await window.scheduler.yield()
          else await new Promise((resolve) => setTimeout(resolve, 0))
          if (disposed || ctx.isContextLost() || root.classList.contains('flat')) return
          renderer = createRenderer(el, ctx, mobile.matches, request)
          invalidate()
        })
        .catch(degrade)
    } else degrade()
    function sizeCanvas() {
      const scale = Math.min(devicePixelRatio, mobile.matches ? 1.65 : 1.8)
      const side = Math.round(Math.min(mobile.matches ? 640 : 1100, el.offsetWidth * scale))
      renderer?.size(side)
    }
    function measure() {
      layout = false
      const bar = mobile.matches ? container.getBoundingClientRect().bottom : 0
      visualHeight = Math.max(1, innerHeight - bar)
      offsets = sequence.map((name, i) => {
        if (i === 0) return 0
        if (i === sequence.length - 1) return document.documentElement.scrollHeight - innerHeight
        return document.getElementById(name).getBoundingClientRect().top + scrollY - bar
      })
      sizeCanvas()
    }
    function progress() {
      let t = 0
      for (let i = 1; i < offsets.length; i++) {
        const end = offsets[i]
        const distance = Math.min(visualHeight * 0.74, (end - offsets[i - 1]) * 0.74)
        const f = clamp(1 + (scrollY - end + 2) / Math.max(1, distance))
        if (f === 0) break
        t = i - 1 + f
      }
      return t
    }
    function draw(now) {
      frame = 0
      if (disposed || document.hidden || paused) return
      const dt = Math.min(70, now - previous || 16)
      previous = now
      if (layout) measure()
      if (dirty) {
        state = getProps()
        dirty = false
      }
      target = progress()
      const still = reduce.matches || stopped
      const diff = target - pose
      const close = Math.abs(diff) < 0.0006
      if (still) pose = Math.round(target)
      else if (close || !ready || Math.abs(diff) > 1.2) pose = target
      else pose += diff * (1 - Math.exp(-dt / (mobile.matches ? 34 : 58)))
      ready = true
      const next = Math.round(pose)
      if (next !== idx) {
        idx = next
        setCurrent(idx)
        el.style.cursor = idx ? 'pointer' : 'grab'
      }
      const a = Math.min(sequence.length - 2, Math.floor(pose)),
        b = a + 1,
        p = pose - a
      // Background and layout follow travel only. Idle rotation never mutates the DOM.
      if (paintedPose !== pose || lastWidth !== innerWidth) {
        paintedPose = pose
        lastWidth = innerWidth
        const exit = a === sequence.length - 2
        const dark = exit && p > 0.445
        main.toggleAttribute('data-ending', target >= sequence.length - 2)
        const blend = p * p * (3 - 2 * p)
        const color = colors[a].map((c, i) => Math.round(c + (colors[b][i] - c) * blend))
        const paint = 'rgb(' + color.join(',') + ')'
        main.style.backgroundColor = document.body.style.backgroundColor = paint
        container.style.backgroundColor = mobile.matches ? paint : ''
        container.dataset.chapter = sequence[idx]
        container.dataset.pose = pose.toFixed(4)
        container.style.setProperty('--phase', (pose / (sequence.length - 1)).toFixed(4))
        header.style.setProperty('--phase', (pose / (sequence.length - 1)).toFixed(4))
        main.dataset.dark =
          rail.dataset.last =
          footer.dataset.dark =
          invite.dataset.dark =
          container.dataset.dark =
            String(dark)
      }
      const away = !mobile.matches && scrollY > 52
      if (controls.dataset.away !== String(away)) controls.dataset.away = String(away)
      const idle = !still && pose === 0
      if (idle) clock += dt / 1000
      const damping = still ? 1 : 1 - Math.exp(-dt / 95)
      x += (aimX - x) * damping
      y += (aimY - y) * damping
      turn += (angle - turn) * damping
      if (!renderer) {
        if (root.classList.contains('flat')) setFallback(flatView(sequence[idx], state))
      } else {
        const moving = renderer.paint(
          sequence[a],
          sequence[b],
          p,
          { ...state, form: selected, turn, x, y, clock, reduced: still },
          dt,
        )
        if (!container.hasAttribute('data-ready')) container.dataset.ready = 'true'
        if (moving || idle || Math.abs(angle - turn) + Math.abs(aimX - x) + Math.abs(aimY - y) > 0.001)
          request()
      }
      if (!still && !close) request()
    }
    function hit(e) {
      if (!renderer || !idx || Math.abs(pose - idx) > 0.32) return -1
      const r = el.getBoundingClientRect()
      return renderer.hit((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)
    }
    function rotate(v) {
      angle = v
      stage.setAttribute('aria-valuenow', Math.round(((((v * 180) / Math.PI) % 360) + 360) % 360) % 360)
      request()
    }
    update.current = (n, freeze) => {
      stopped = freeze
      selected = n
      request()
    }
    listen(stage, 'pointerdown', (e) => {
      if (!e.isPrimary) return
      stage.setPointerCapture(e.pointerId)
      grip = { x: e.clientX, y: e.clientY, id: e.pointerId, angle, idx }
    })
    listen(stage, 'pointermove', (e) => {
      if (grip?.id === e.pointerId && !idx) rotate(grip.angle + (e.clientX - grip.x) * 0.025)
    })
    listen(stage, 'lostpointercapture', () => {
      grip = null
    })
    let tapTarget
    listen(el, 'pointerdown', (e) => {
      tapTarget = null
      if (!e.isPrimary || e.button !== 0) return
      el.setPointerCapture(e.pointerId)
      grip = { x: e.clientX, y: e.clientY, id: e.pointerId, angle, idx }
    })
    listen(el, 'pointermove', (e) => {
      const r = el.getBoundingClientRect()
      if (grip?.id === e.pointerId && !idx) {
        const dx = e.clientX - grip.x
        const dy = e.clientY - grip.y
        if (e.pointerType === 'mouse' || Math.abs(dx) > Math.max(5, Math.abs(dy)))
          rotate(grip.angle + (dx * 5) / r.width)
      } else if (e.pointerType === 'mouse') {
        if (!reduce.matches) {
          aimX = (e.clientX - r.left) / r.width - 0.5
          aimY = 0.5 - (e.clientY - r.top) / r.height
        }

        request()
      }
    })
    listen(el, 'pointerup', (e) => {
      if (grip?.id !== e.pointerId || grip.idx !== idx) return
      const dx = e.clientX - grip.x,
        dy = e.clientY - grip.y
      if (Math.abs(dx) > Math.max(Math.abs(dy), 28))
        cycle(sequence[idx], Math.sign(dx) * (document.dir === 'rtl' ? 1 : -1))
      else if (Math.hypot(dx, dy) < 10) {
        const k = hit(e)
        if (k >= 0) tapTarget = command(sequence[idx], k)
      }
      grip = null
    })
    // Opening on pointerup retargets the following touch click to the new dialog's backdrop.
    listen(el, 'click', () => {
      const target = tapTarget
      tapTarget = null
      if (target?.isConnected) target.click()
    })
    listen(el, 'pointercancel', () => {
      tapTarget = null
      grip = null
    })
    listen(el, 'lostpointercapture', () => {
      grip = null
    })
    listen(el, 'pointerleave', () => {
      aimX = aimY = 0
      request()
    })
    listen(stage, 'keydown', (e) => {
      const dir = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1 }[e.key]
      if (dir || ['Home', 'End', 'Escape'].includes(e.key)) {
        e.preventDefault()
        rotate(dir ? angle + (dir * Math.PI) / 8 : e.key === 'End' ? (359 * Math.PI) / 180 : 0)
      }
    })
    listen(window, 'scroll', request)
    listen(window, 'resize', invalidate)
    listen(reduce, 'change', invalidate)
    listen(document, 'visibilitychange', invalidate)
    listen(el, 'webglcontextlost', degrade)
    const observer = new ResizeObserver(invalidate)
    for (const node of document.querySelectorAll('.chapter,.field-stage,.field-footer,.scene-window'))
      observer.observe(node)
    const watch = new MutationObserver((changes) => {
      paused = root.classList.contains('modal-open')
      if (changes.some((c) => ['dir', 'lang', 'open', 'class'].includes(c.attributeName))) layout = true
      dirty = true
      request()
    })
    watch.observe(main, {
      attributes: true,
      subtree: true,
      attributeFilter: ['data-choice', 'data-category', 'data-assembly', 'open'],
    })
    watch.observe(root, { attributes: true, attributeFilter: ['class', 'lang', 'dir'] })
    invalidate()
    return () => {
      disposed = true
      abort.abort()
      observer.disconnect()
      watch.disconnect()
      cancelAnimationFrame(frame)
      renderer?.dispose()
      root.classList.remove('flat')
      document.body.style.backgroundColor = ''
    }
  }, [])
  const kind = sequence[current]
  const label = prompts[language][current]
  const ticket = kind === 'builds' || (kind === 'faq' && /^\d+$/.test(fallback))
  return (
    <div className="scene-window">
      <picture className="hero-picture">
        <source media={hero.query} srcSet={hero.mobile} />
        <img
          aria-hidden="true"
          fetchPriority="high"
          src={hero.desktop}
          className="scene-still"
          alt=""
          width="640"
          height="640"
        />
      </picture>
      <canvas ref={canvas} className="continuum" aria-hidden="true" hidden={fail} />
      {fail &&
        current > 0 &&
        fallback &&
        (ticket ? (
          <span className="flat-ticket" aria-hidden="true">
            {fallback}
          </span>
        ) : (
          <img className="poster" data-model={!['work', 'reel'].includes(kind)} alt="" src={fallback} />
        ))}
      {current > 0 && (
        <div className="scene-caption">
          <span className="mono" dir="ltr">
            {String(current).padStart(2, '0')} / {String(sequence.length - 1).padStart(2, '0')}
          </span>
          {['partners', 'services', 'builds'].includes(kind) || fail ? (
            <span>{label}</span>
          ) : (
            <button onClick={() => command(kind, kind === 'reel' ? 1 : 0)?.click()}>
              {label}
              <Icon name="diagonal" size={16} className="rtl-flip" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
