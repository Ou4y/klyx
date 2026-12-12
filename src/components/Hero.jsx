import { useCallback, useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import { ProjectControls } from './ProjectControls'
import { clayProject, projects } from '../data/projects'
import { siteContent } from '../data/siteContent'
import { useLocale } from '../i18n/locale-context'

const features = [clayProject, ...projects.filter(project => project !== clayProject)]

export function Hero({ onOpen }) {
  const { language, isArabic } = useLocale()
  const { hero: copy, work } = siteContent[language]
  const [index, setIndex] = useState(0)
  const current = features[index]
  const stack = useRef(null)
  const gesture = useRef(null)
  const direction = isArabic ? -1 : 1
  const step = useCallback(delta => setIndex(previous => (previous + delta + features.length) % features.length), [])

  // A trackpad flick emits a long tail of wheel events. Advance once per gesture.
  useEffect(() => {
    const element = stack.current
    let last = 0
    let distance = 0
    let moved = false
    function wheel(event) {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
      event.preventDefault()
      if (event.timeStamp - last > 180) {
        distance = 0
        moved = false
      }
      last = event.timeStamp
      distance += event.deltaX * (event.deltaMode === 0 ? 1 : 32)
      if (!moved && Math.abs(distance) >= 30) {
        step(Math.sign(distance) * direction)
        moved = true
      }
    }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => element.removeEventListener('wheel', wheel)
  }, [direction, step])

  function startSwipe(event) {
    if (!event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture.current = { x: event.clientX, y: event.clientY, id: event.pointerId }
  }

  function trackSwipe(event) {
    const start = gesture.current
    if (start?.id !== event.pointerId) return
    const dx = start.x - event.clientX
    const dy = start.y - event.clientY
    if (Math.hypot(dx, dy) > 9) start.dragged = true
    if (event.type === 'pointerup' && Math.abs(dx) > Math.max(32, Math.abs(dy) * 1.25)) {
      step(Math.sign(dx) * direction)
    }
  }

  function navigate(event) {
    const delta = { ArrowLeft: -direction, ArrowRight: direction }[event.key]
    if (delta) step(delta)
    else if (event.key === 'Home') setIndex(0)
    else if (event.key === 'End') setIndex(features.length - 1)
    else return
    event.preventDefault()
  }

  return (
    <section className="container hero" id="hero" aria-labelledby="hero-title">
      <div className="hero-heading">
        <p className="studio-location mono"><Icon name="domain" size={19} />{copy.location}</p>
        <h1 id="hero-title">
          {copy.title.map(line => <span className="hero-line" key={line}>{line}</span>)}
        </h1>
        <div className="hero-aside">
          <p>{copy.lead}</p>
          <div className="hero-actions">
            <a className="primary-link" href="#work">{copy.work} <Icon name="down" size={19} /></a>
            <a className="text-link" href="#contact">{copy.contact} <Icon name="diagonal" className="rtl-flip" size={19} /></a>
          </div>
        </div>
      </div>
      <figure className="feature" aria-label={copy.feature}>
        <button ref={stack} className="feature-stack" type="button" aria-haspopup="dialog" aria-label={work.openProject(current.name)}
          onPointerDown={startSwipe} onPointerMove={trackSwipe} onPointerUp={trackSwipe}
          onPointerCancel={() => { gesture.current = null }} onKeyDown={navigate}
          onClick={event => {
            if (!event.detail || !gesture.current?.dragged) onOpen(current, event.currentTarget)
          }}>
          {features.map(({ id, homepage }, i) => {
            const offset = ((i - index) * direction + features.length) % features.length
            const position = offset === features.length - 1 ? 2 : offset <= 1 ? offset : 'back'
            return <img key={id} data-position={position} draggable="false" src={homepage}
              fetchPriority={i === 0 ? 'high' : 'auto'} alt="" />
          })}
        </button>
        <figcaption>
          <button type="button" className="text-link" aria-haspopup="dialog" aria-live="polite"
            onClick={event => onOpen(current, event.currentTarget)}>
            <bdi>{current.name}</bdi> <Icon name="diagonal" size={17} className="rtl-flip" />
          </button>
          <ProjectControls index={index} count={features.length} onStep={step} loop />
        </figcaption>
      </figure>
    </section>
  )
}
