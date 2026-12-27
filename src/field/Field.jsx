import { Partners } from './Partners.jsx'
import { Gallery } from './Gallery'
import { Offer } from './Offer'
import { Process, Questions, Invitation } from './Closer'

import { useEffect, useCallback, useRef, useState, useSyncExternalStore } from 'react'
import { useLocale } from '../i18n/locale-context'
import { Icon } from '../components/Icon'
import { CaseStudy } from './CaseStudy'
import { siteContent } from '../data/siteContent'
import { vertex } from './vertex'
import { work } from './story'
import { rooms } from './media'
import { serviceExplorerContent } from '../data/serviceExplorer'
import { casePath, homePath, pagePath, projectClick } from './routes'
import { useInitialAnchor } from '../hooks/useInitialAnchor'
import { Continuum } from './Continuum'

const labels = {
  en: {
    links: ['Work', 'Partners', 'Expertise', 'Packages', 'Process', 'FAQ'],
    start: 'Start a project',
    city: 'Design & technology studio · Cairo, Egypt',
    heading: ['Websites', 'Software', 'Systems'],
    summary:
      'We’re KLYX, a Cairo studio building websites for your customers and software for your team to manage bookings, sales and inventory.',
    explore: 'View our work',
    services: 'What we do',
    rotate: 'Drag to rotate',
    top: 'Back to top',
    forms: ['Knot', 'Orbit', 'Wave'],
  },
  ar: {
    links: ['أعمالنا', 'شركاؤنا', 'الخدمات', 'الباقات', 'طريقة العمل', 'الأسئلة'],
    start: 'ابدأ مشروعك',
    city: 'استوديو تصميم وتكنولوجيا · القاهرة، مصر',
    heading: ['مواقع', 'برمجيات', 'أنظمة'],
    summary:
      'نحن KLYX، استوديو في القاهرة. نصمّم مواقع لعملائك ونطوّر برمجيات لفريقك لإدارة الحجوزات والمبيعات والمخزون.',
    explore: 'تصفّح أعمالنا',
    services: 'خدماتنا',
    rotate: 'اسحب للتدوير',
    top: 'العودة للأعلى',
    forms: ['عقدة', 'مدار', 'موجة'],
  },
}
const anchors = ['#work', '#partners', '#services', '#builds', '#how-we-work', '#faq']

// Serve all answers and service links until the browser attaches the controls.
const subscribe = () => () => {}
const client = () => true
const server = () => false

export function Field({ linked = false }) {
  const ProjectLink = linked ? 'a' : 'button'
  const interactive = useSyncExternalStore(subscribe, client, server)
  const [frozen, setFrozen] = useState(false)
  const { language, isArabic, toggleLanguage } = useLocale()
  const copy = labels[language]
  const { header } = siteContent[language]
  const [expanded, setExpanded] = useState(false)
  const [form, setForm] = useState(0)
  const [project, setProject] = useState(null)
  const trigger = useRef(null)
  const [intent, setIntent] = useState(null)
  const menu = useRef(null)

  const close = useCallback(() => {
    setProject(null)
    if (history.state?.caseFrom) history.back()
    else if (location.hash.startsWith('#case-')) history.replaceState(null, '', '#work')
  }, [])
  useEffect(() => {
    const read = () => {
      const item = work.find((p) => location.hash === '#case-' + p.id)
      if (item) {
        trigger.current ||= document.querySelector('[data-project="' + item.id + '"]')
        setIntent(null)
      }
      setProject(item || null)
    }
    const initial = requestAnimationFrame(read)
    window.addEventListener('hashchange', read)
    return () => {
      cancelAnimationFrame(initial)
      window.removeEventListener('hashchange', read)
    }
  }, [])
  const open = useCallback((item, element) => {
    trigger.current = element
    history.pushState({ caseFrom: location.hash || '#top' }, '', '#case-' + item.id)
    setProject(item)
  }, [])
  const [choice, setChoice] = useState(null)
  const briefTrigger = useRef(null)
  const inquire = (element, context = choice) => {
    briefTrigger.current = element
    const item = serviceExplorerContent[language].categories.find((c) => c.id === context?.id)?.packages[
      context?.tier
    ]
    setIntent(item ? { ...context, package: item.name } : context || {})
    setExpanded(false)
  }
  const fromCase = () => {
    const details = { id: project === vertex ? 'internal-tools' : 'commerce', project: project.name }
    history.replaceState(null, '', history.state?.caseFrom || '#work')
    setProject(null)
    inquire(trigger.current, details)
  }
  const rail = useRef()
  useEffect(() => {
    if (!expanded) return
    function dismiss(event) {
      if (!menu.current.closest('header').contains(event.target)) setExpanded(false)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [expanded])
  useEffect(() => {
    const bar = rail.current
    const links = [...bar.querySelectorAll('a')]
    const targets = links.map((a) => document.getElementById(a.hash.slice(1)))
    let previous, visible, frame
    let positions = []
    function measure() {
      positions = targets.map((target) => target.getBoundingClientRect().top + scrollY)
      schedule()
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(scroll)
    }
    function scroll() {
      frame = 0
      const current = positions.reduce(
        (found, target, i) => (target <= scrollY + innerHeight * 0.33 ? i : found),
        0,
      )
      if (previous !== current) {
        links[previous]?.removeAttribute('aria-current')
        links[current].setAttribute('aria-current', 'location')
        previous = current
      }
      const active = scrollY > innerHeight * 0.53 && innerWidth > 740
      if (active !== visible) {
        bar.inert = !active
        bar.dataset.visible = visible = active
      }
      if (!active) return
      bar.style.setProperty(
        '--read',
        scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight),
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    for (const item of document.querySelectorAll('.chapter,.field-stage,.field-footer'))
      observer.observe(item)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
    }
  }, [language])
  useInitialAnchor()
  useEffect(() => {
    document.documentElement.classList.add('enhanced')
    return () => document.documentElement.classList.remove('enhanced')
  }, [])
  return (
    <>
      <div id="top" />
      <header
        className="field-header container"
        onKeyDown={(event) => {
          if (event.key === 'Escape' && expanded) {
            setExpanded(false)
            menu.current.focus()
          }
        }}
      >
        <a href="#top" className="field-logo" aria-label={header.home} onClick={() => setExpanded(false)}>
          <img src="/brand/klyx-wordmark-dark.svg" alt="KLYX" width="620" height="180" />
        </a>
        <div className="field-actions">
          {linked ? (
            <a
              className="locale-link"
              lang={isArabic ? 'en' : 'ar'}
              aria-label={isArabic ? 'EN · English' : 'العربية'}
              href={homePath(isArabic ? 'en' : 'ar')}
              onClick={(event) => {
                const chapter = document.querySelector('.scene-window')?.dataset.chapter
                event.currentTarget.hash = chapter && chapter !== 'top' ? chapter : ''
              }}
            >
              {header.language}
            </a>
          ) : (
            <button
              type="button"
              lang={isArabic ? 'en' : 'ar'}
              aria-label={isArabic ? 'EN · English' : 'العربية'}
              onClick={toggleLanguage}
            >
              {header.language}
            </button>
          )}
          {linked && (
            <a className="pill static-only" href="#contact">
              {copy.start}
              <Icon name="diagonal" />
            </a>
          )}
          <button
            className="pill"
            type="button"
            aria-haspopup="dialog"
            onClick={(e) => inquire(e.currentTarget)}
          >
            {copy.start}
            <Icon name="diagonal" className="rtl-flip" />
          </button>
          <button
            type="button"
            className="field-menu"
            ref={menu}
            aria-controls="field-links"
            aria-expanded={expanded}
            aria-label={expanded ? header.closeMenu : header.menu}
            onClick={() => setExpanded(!expanded)}
          >
            <Icon name={expanded ? 'close' : 'menu'} size={24} />
          </button>
        </div>
        <nav id="field-links" aria-label={header.primaryNav} data-open={expanded}>
          {copy.links.map((text, i) => (
            <a key={anchors[i]} href={anchors[i]} onClick={() => setExpanded(false)}>
              {text}
            </a>
          ))}
        </nav>
      </header>
      <main id="main-content" tabIndex="-1">
        <Continuum form={form} frozen={frozen} />
        <section className="field-stage container" aria-labelledby="field-title">
          <div className="stage-body">
            <div className="field-intro">
              <div className="city mono">
                <span className="signal" />
                {copy.city}
              </div>
              <h1 id="field-title">
                {copy.heading.map((line) => (
                  <span key={line}>
                    {line}
                    <i>.</i>{' '}
                  </span>
                ))}
              </h1>
              <p>{copy.summary}</p>
              <div className="field-ctas">
                <a className="pill" href="#work">
                  {copy.explore}
                  <Icon name="down" />
                </a>
                <a href="#services">
                  {copy.services}
                  <Icon name="diagonal" className="rtl-flip" size={18} />
                </a>
              </div>
            </div>
            <div className="form-stage" role="group" aria-label={copy.rotate}>
              <div className="form-controls">
                <div
                  className="form-drag mono"
                  tabIndex={0}
                  role="slider"
                  aria-label={copy.rotate}
                  aria-valuemin="0"
                  aria-valuemax="359"
                  aria-valuenow="0"
                >
                  <svg
                    width="23"
                    height="18"
                    viewBox="0 0 26 18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  >
                    <path d="M9 14C-4 12 1 4 13 4s17 8 4 10m-1-3-3 3 3 3" />
                  </svg>
                  {copy.rotate}
                </div>
                <div className="form-options">
                  {copy.forms.map((name, i) => (
                    <button
                      key={name}
                      type="button"
                      title={name}
                      aria-label={name}
                      aria-pressed={form === i}
                      onClick={() => setForm(i)}
                    >
                      <svg viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth="1.5">
                        {i === 0 ? (
                          <path d="M15 9C3 9 1 20 7 23s9-7 14-12S31 22 22 23 18 3 12 4 2 13 13 17 31 11 15 9Z" />
                        ) : i === 1 ? (
                          [0, 55, 110].map((a) => (
                            <ellipse
                              key={a}
                              cx="15"
                              cy="15"
                              rx="6"
                              ry="12"
                              transform={'rotate(' + a + ' 15 15)'}
                            />
                          ))
                        ) : (
                          [8, 13, 18].map((y) => <path key={y} d={'M3 ' + y + 'c8 11 16-11 24 0'} />)
                        )}
                      </svg>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="motion-toggle"
                  aria-label={
                    isArabic
                      ? frozen
                        ? 'استئناف الحركة'
                        : 'إيقاف الحركة مؤقتًا'
                      : frozen
                        ? 'Resume motion'
                        : 'Pause motion'
                  }
                  onClick={() => setFrozen(!frozen)}
                >
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d={frozen ? 'M6 3v18l14-9z' : 'M6 4h4v16H6zm8 0h4v16h-4z'} />
                  </svg>
                </button>
              </div>
            </div>
          </div>
          <div className="stage-index">
            <a href="#work" className="scroll-link mono">
              <Icon name="down" size={18} />
              {isArabic ? 'مرّر للاستكشاف' : 'Scroll to explore'}
            </a>
            <ProjectLink
              className="spotlight"
              href={linked ? casePath(language, vertex.id) : undefined}
              onClick={(e) => projectClick(e, vertex, open)}
              aria-haspopup="dialog"
            >
              <img src={rooms(language, true)} width="220" height="122" alt="" />
              <span>
                <small className="mono">{isArabic ? 'مشروع مميز' : 'Featured project'}</small>
                <bdi>vertexPS</bdi>{' '}
                <span>{isArabic ? 'نظام إدارة مقهى بلايستيشن' : 'PlayStation café system'}</span>
              </span>
              <Icon name="diagonal" className="rtl-flip" />
            </ProjectLink>
          </div>
        </section>
        <Gallery onOpen={open} linked={linked} />
        <Partners interactive={interactive} inquire={inquire} linked={linked} />
        <Offer interactive={interactive} onChoice={setChoice} inquire={inquire} linked={linked} />
        <Process interactive={interactive} />
        <Questions interactive={interactive} key={language} />
        <Invitation
          intent={intent}
          trigger={briefTrigger}
          closeBrief={() => setIntent(null)}
          inquire={inquire}
        />
      </main>
      <nav
        className="reading-rail"
        ref={rail}
        aria-label={isArabic ? 'تنقّل بين الأقسام' : 'Jump to section'}
      >
        <a href="#top" aria-label={copy.top}>
          <img src="/brand/klyx-k-light.svg" alt="KLYX" />
        </a>
        {copy.links.map((t, i) => (
          <a key={i} href={anchors[i]}>
            {t}
          </a>
        ))}
        <a href="#contact">
          {isArabic ? 'تواصل' : 'Contact'}
          <Icon name="diagonal" size={15} />
        </a>
      </nav>
      <footer id="signature" className="container field-footer">
        <div className="footer-inner">
          <div className="mono">
            {isArabic ? 'تصميم وتكنولوجيا · القاهرة، مصر' : 'Design & technology · Cairo, Egypt'}
          </div>
          <a className="footer-stamp" href="#top" aria-label={header.home} dir="ltr">
            {[0, 1, 2, 3].map((i) => (
              <span key={i}>
                <img src="/brand/klyx-wordmark-light.svg" alt="" />
              </span>
            ))}
          </a>
          <a href="#top">
            {copy.top}
            <Icon name="down" />
          </a>
          <button className="solid" aria-haspopup="dialog" onClick={(e) => inquire(e.currentTarget)}>
            {copy.start}
            <Icon name="diagonal" className="rtl-flip" />
          </button>
          {linked && (
            <nav className="legal-links" aria-label={siteContent[language].footer.legal}>
              <a href={pagePath(language, 'privacy')}>{siteContent[language].footer.privacy}</a>
              <a href={pagePath(language, 'terms')}>{siteContent[language].footer.terms}</a>
            </nav>
          )}
        </div>
      </footer>
      {project && (
        <CaseStudy
          key={project.id}
          linked={linked}
          onInquire={fromCase}
          project={project}
          onClose={close}
          returnFocusRef={trigger}
        />
      )}
    </>
  )
}
