import { useState } from 'react'
import { siteContent } from '../data/siteContent'
import { useLocale } from '../i18n/locale-context'
import { Icon } from '../components/Icon'
import { work, stores } from './story'
import { thumb, cover, rooms } from './media'
import { casePath, projectClick } from './routes'

export function Gallery({ onOpen, linked }) {
  const Entry = linked ? 'a' : 'button'
  const { language, isArabic: ar } = useLocale()
  const labels = siteContent[language].work
  const [grid, setGrid] = useState(false)
  const [index, setIndex] = useState(0)
  const [slide, setSlide] = useState(0)
  const selected = stores[slide]
  return (
    <>
      <section id="work" className="archive chapter" data-choice={index}>
        <div className="container">
          <div className="folio mono">01 / 09</div>
          <div className="spread-head">
            <h2 className="display">{labels.title}</h2>
            <div className="switcher" role="group" aria-label={labels.title}>
              <button aria-pressed={!grid} onClick={() => setGrid(false)}>
                <Icon name="menu" size={16} />
                {ar ? 'قائمة' : 'Index'}
              </button>
              <button aria-pressed={grid} onClick={() => setGrid(true)}>
                <Icon name="tools" size={16} />
                {ar ? 'شبكة' : 'Grid'}
              </button>
            </div>
          </div>
          <div className={grid ? 'print-grid' : 'directory'}>
            {work.map((p, i) => (
              <Entry
                key={p.id}
                data-project={p.id}
                href={linked ? casePath(language, p.id) : undefined}
                aria-haspopup="dialog"
                data-selected={index === i}
                aria-label={labels.openProject(p.name)}
                onFocus={() => setIndex(i)}
                onPointerMove={(e) => {
                  if (e.pointerType === 'mouse') setIndex(i)
                }}
                onClick={(e) => {
                  setIndex(i)
                  projectClick(e, p, onOpen)
                }}
              >
                {grid ? (
                  <img
                    className={i ? '' : 'vertex-cover'}
                    src={i ? cover(p.id) : rooms(language)}
                    decoding="async"
                    alt=""
                  />
                ) : (
                  <span className="mono">0{i + 1}</span>
                )}
                <bdi>{p.name}</bdi>
                {!i && !grid && <small>{ar ? 'إدارة مقهى' : 'Café software'}</small>}
                <Icon name="diagonal" className="rtl-flip" size={23} />
              </Entry>
            ))}
          </div>
          <a href="#reel" className="inline-link">
            {ar ? 'تصفّح المتاجر' : 'Explore the storefronts'}
            <Icon name="down" size={18} />
          </a>
        </div>
      </section>
      <section id="reel" className="film chapter" data-choice={slide}>
        <div className="container">
          <div className="folio mono">
            <bdi dir="ltr">02 / 09</bdi> {labels.reel}
          </div>
          <h2 className="display">{ar ? 'تجربة التسوّق على الهاتف.' : 'Shopping on mobile.'}</h2>
          <div className="reel-nav" aria-label={labels.reel} role="group">
            {stores.map((p, i) => (
              <button key={p.id} aria-label={p.name} aria-pressed={slide === i} onClick={() => setSlide(i)}>
                <img loading="lazy" decoding="async" alt="" src={thumb(p.id)} />
              </button>
            ))}
          </div>
          <div className="reel-story" aria-live="polite">
            <h3>
              <bdi>{selected.name}</bdi>
            </h3>
            <p>{selected.description[language]}</p>
            <Entry
              href={linked ? casePath(language, selected.id) : undefined}
              className="solid"
              aria-haspopup="dialog"
              onClick={(e) => projectClick(e, selected, onOpen)}
            >
              {labels.viewProject(selected.name)}
              <Icon name="diagonal" className="rtl-flip" />
            </Entry>
          </div>
        </div>
      </section>
    </>
  )
}
