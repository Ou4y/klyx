import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { projects } from '../data/projects'
import { siteContent } from '../data/siteContent'
import { useLocale } from '../i18n/locale-context'
import { getMediaQuery, mediaQueryMatches, subscribeToMediaQuery } from '../utils/browser'
import { Icon } from './Icon'
import { ProjectControls } from './ProjectControls'

// A full run on either side keeps the edges filled during native swipes and wraps.
const count = projects.length
const strip = [...projects, ...projects, ...projects]
const start = count + Math.floor((count - 1) / 2)
const motionQuery = '(prefers-reduced-motion: no-preference)'
const msPerScreen = 4600

function centerScreen(track, index, animate) {
  const screen = track.children[index]
  const left = screen.offsetLeft - (track.clientWidth - screen.offsetWidth) / 2
  const smooth = animate && mediaQueryMatches(motionQuery)
  track.scrollTo({ left, behavior: smooth ? 'smooth' : 'instant' })
}

export function StudioReel({ onOpen, dialogOpen }) {
  const { language, isArabic } = useLocale()
  const copy = siteContent[language].work
  const trackRef = useRef(null)
  const [active, setActive] = useState(start)
  const current = useRef(start)
  const progress = useRef(0)
  const cycleWidth = useRef(0)
  const [motion, setMotion] = useState(() => mediaQueryMatches(motionQuery))
  const [visible, setVisible] = useState(false)
  const [paused, setPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const [focused, setFocused] = useState(false)
  const [manual, setManual] = useState(false)
  const idle = useRef()
  const playing = motion && visible && !paused && !hover && !focused && !manual && !dialogOpen
  const index = active % count
  // Expose one instance of each project, including at the two ends of a manual swipe.
  const first = Math.max(0, Math.min(strip.length - count, active - Math.floor(count / 2)))

  useEffect(() => {
    const query = getMediaQuery(motionQuery)
    const unsubscribe = subscribeToMediaQuery(query, () => setMotion(query.matches))
    let inView = false
    const update = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      update()
    })
    observer.observe(trackRef.current)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearTimeout(idle.current)
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
      unsubscribe()
    }
  }, [])

  useLayoutEffect(() => {
    const track = trackRef.current
    const screens = Array.from(track.children)
    let width, step, origin
    function render() {
      const position = (track.scrollLeft - origin) / step
      const nearest = Math.max(0, Math.min(strip.length - 1, Math.round(position)))
      if (nearest !== current.current) {
        current.current = nearest
        setActive(nearest)
      }
      screens.forEach((screen, i) => {
        const distance = (i - position) * step / width
        if (Math.abs(distance) > 5) return
        screen.style.setProperty('--tilt', `${-Math.sign(distance) * Math.min(39, Math.abs(distance) * 26)}deg`)
        screen.style.setProperty('--depth', `${Math.max(-250, -Math.abs(distance) * 100)}px`)
      })
    }
    function measure() {
      width = screens[0].offsetWidth
      cycleWidth.current = screens[count].offsetLeft - screens[0].offsetLeft
      step = cycleWidth.current / count
      origin = screens[0].offsetLeft - (track.clientWidth - width) / 2
      centerScreen(track, current.current, false)
      progress.current = track.scrollLeft
      render()
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    track.addEventListener('scroll', render, { passive: true })
    return () => {
      observer.disconnect()
      track.removeEventListener('scroll', render)
    }
  }, [language])

  useLayoutEffect(() => {
    if (!playing) return
    const track = trackRef.current
    let frame, last
    // Keep subpixel progress on high refresh rate displays. offsetLeft also
    // supplies the sign of the distance for browsers with negative RTL scroll.
    progress.current = track.scrollLeft
    function advance(time) {
      const cycle = cycleWidth.current
      const elapsed = Math.min(time - (last ?? time), 64)
      last = time
      let position = progress.current + elapsed * cycle / (msPerScreen * count)
      if (position / cycle >= 2) position -= cycle
      if (position / cycle < 1) position += cycle
      progress.current = position
      track.scrollLeft = position
      frame = requestAnimationFrame(advance)
    }
    frame = requestAnimationFrame(advance)
    return () => cancelAnimationFrame(frame)
  }, [playing, language])

  function hold() {
    clearTimeout(idle.current)
    setManual(true)
  }
  function release() {
    clearTimeout(idle.current)
    idle.current = setTimeout(() => setManual(false), 1100)
  }
  function step(delta, focus = false) {
    const track = trackRef.current
    let from = focus ? Array.prototype.indexOf.call(track.children, document.activeElement) : current.current
    if (from < 0) from = current.current
    if (from + delta < 0 || from + delta >= strip.length) {
      from = count + from % count
      centerScreen(track, from, false)
    }
    hold()
    centerScreen(track, from + delta, !focus)
    if (focus) track.children[from + delta].focus({ preventScroll: true })
    release()
  }
  function moveFocus(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    step((event.key === 'ArrowRight' ? 1 : -1) * (isArabic ? -1 : 1), true)
  }

  return (
    <section className="reel section" id="reel" aria-labelledby="reel-title"
      onFocus={event => setFocused(event.target.matches(':focus-visible'))}
      onBlur={() => setFocused(false)}>
      <div className="container section-heading heading-with-note">
        <h2 id="reel-title">{copy.reel}</h2>
        <div className="reel-tools">
          <p>{copy.hint}</p>
          {motion && (
            <button className="reel-toggle" type="button" onClick={() => setPaused(value => !value)}>
              {paused ? <Icon name="play" size={16} /> : <span aria-hidden="true" />}
              {paused ? copy.play : copy.pause}
            </button>
          )}
        </div>
      </div>
      <div ref={trackRef} className="reel-track" dir={isArabic ? 'rtl' : 'ltr'} onKeyDown={moveFocus}
        onPointerEnter={event => { if (event.pointerType === 'mouse') setHover(true) }}
        onPointerLeave={() => setHover(false)}
        onTouchStart={hold} onTouchEnd={release} onTouchCancel={release}
        onWheel={event => { if (event.deltaX) { hold(); release() } }}>
        {strip.map((project, i) => (
          <button key={i} type="button" aria-haspopup="dialog" aria-label={copy.viewProject(project.name)}
            tabIndex={active === i ? 0 : -1} aria-hidden={i < first || i >= first + count}
            onClick={event => {
              centerScreen(trackRef.current, i, false)
              onOpen(project, event.currentTarget)
            }}>
            <img className="project-screen" src={project.homepage} alt="" draggable="false" />
          </button>
        ))}
      </div>
      <div className="container reel-bar">
        <button className="text-link" type="button" aria-haspopup="dialog"
          onClick={event => onOpen(projects[index], event.currentTarget)}>
          <bdi>{projects[index].name}</bdi> <span>{copy.view}</span><Icon name="diagonal" className="rtl-flip" />
        </button>
        <ProjectControls index={index} count={count} onStep={step} loop />
      </div>
    </section>
  )
}
