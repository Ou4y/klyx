import { useEffect, useState, useRef } from 'react'
import { Packages } from '../components/Packages'
import { Icon } from '../components/Icon'
import { useLocale } from '../i18n/locale-context'
import { siteContent } from '../data/siteContent'
import { serviceExplorerContent } from '../data/serviceExplorer'
import { siteConfig } from '../config/site'
import { order } from './story'
import { servicePath } from './routes'

import { Modal } from '../components/Modal'

function Scope({ item, labels, close, trigger, start }) {
  const { isArabic } = useLocale()
  return (
    <Modal
      id="scope"
      variant="case-layer scope-layer"
      labelledBy="scope-title"
      closeLabel={isArabic ? 'إغلاق' : 'Close'}
      returnFocusRef={trigger}
      onClose={close}
      toolbarClassName="case-close"
      toolbar={<span className="mono">{labels.keyScope}</span>}
    >
      <div className="scope-text">
        <h2 id="scope-title">{item.name}</h2>
        {[
          [labels.bestFor, [item.bestFor]],
          [labels.launchCare, [item.launchCare]],
          [labels.completeScope, item.inclusions],
          [labels.exclusions, item.exclusions],
          [labels.qualifications, item.qualifications],
        ].map(([title, items]) =>
          items?.length ? (
            <div key={title}>
              <h3>{title}</h3>
              <ul>
                {items.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </div>
          ) : null,
        )}
        <button className="solid" onClick={start}>
          {isArabic ? 'ناقش هذه الباقة' : 'Discuss this package'}
          <Icon name="diagonal" className="rtl-flip" />
        </button>
      </div>
    </Modal>
  )
}

export function Offer({ onChoice, inquire, linked, interactive }) {
  const { language, isArabic } = useLocale()
  const { services: base, servicesSection, serviceExplorer } = siteContent[language]
  const { categories: packages, labels } = serviceExplorerContent[language]

  const categories = order.map((i) => packages[i])
  const services = order
    .map((i) => base[i])
    .map((s) =>
      s.id === 'internal-tools'
        ? {
            ...s,
            title: isArabic ? 'أنظمة الأعمال' : 'Business systems',
            summary: isArabic
              ? 'نربط المبيعات والمخزون وتقارير الفريق في نظام يناسب طريقة عملك.'
              : 'Give your team one place to track sales, stock and shifts.',
            items: isArabic
              ? ['برمجيات مخصصة ولوحات متابعة', 'ربط نقاط البيع والمخزون', 'تخطيط سير العمل وتكامل الأنظمة']
              : [
                  'Custom software and reporting dashboards',
                  'Point of sale and inventory workflows',
                  'Integration planning and implementation',
                ],
          }
        : s,
    )
  const [key, setKey] = useState(0)
  const [tier, setTier] = useState(0)
  const [scope, setScope] = useState(false)
  const [catalog, setCatalog] = useState(false)
  const [compare, setCompare] = useState(false)
  const trigger = useRef()
  const details = useRef()
  const selected = services[key]
  const current = categories[key]
  const item = current.packages[tier]
  const selection = { id: selected.id, package: item.name, tier }
  function chooseTier(i) {
    setTier(i)
    onChoice({ id: selected.id, package: current.packages[i].name, tier: i })
  }
  function select(n) {
    onChoice({ id: services[n].id })
    setKey(n)
    setTier(0)
  }
  useEffect(() => {
    function route() {
      const id = location.hash.slice(1)
      if (id !== 'packages' && !packages.some((category) => category.id === id)) return
      setCatalog(true)
      details.current.open = true
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }))
    }
    const initial = requestAnimationFrame(route)
    window.addEventListener('hashchange', route)
    return () => {
      cancelAnimationFrame(initial)
      window.removeEventListener('hashchange', route)
    }
  }, [packages])
  const message = isArabic
    ? 'مرحبًا KLYX، أود الاستفسار عن ' + item.name + '.'
    : 'Hello KLYX, I would like to discuss the ' + item.name + ' package.'
  return (
    <>
      <section id="services" className="switchboard chapter" data-choice={key}>
        <div className="container duette">
          <div className="instrument">
            <div className="folio mono">04 / 09</div>
            <h2 className="display">{servicesSection.title.join(' ')}</h2>
          </div>
          <div className="key-list">
            {services.map((s, i) => (
              <div key={s.id} data-active={key === i}>
                <h3>
                  <button
                    disabled={!interactive}
                    aria-expanded={!interactive || key === i}
                    aria-controls={'key-' + s.id}
                    onClick={() => select(i)}
                  >
                    <span className="mono">0{i + 1}</span>
                    {s.title}
                    <Icon name={key === i ? 'check' : 'plus'} size={24} />
                  </button>
                </h3>
                <div id={'key-' + s.id} hidden={interactive && key !== i} className="key-details">
                  <p>{s.summary}</p>
                  <ul>
                    {s.items.map((item) => (
                      <li key={item}>
                        <Icon name="check" size={16} />
                        {item}
                      </li>
                    ))}
                  </ul>
                  {i === 0 && (
                    <p className="partners">
                      {isArabic
                        ? 'نخطط لشراكات مع Odoo وFoodics لإدارة الأعمال ونقاط البيع.'
                        : 'We’re planning partnerships with Odoo for business management and Foodics for restaurant operations.'}
                    </p>
                  )}
                  <div className="action-line service-actions">
                    <a className="inline-link" href="#builds">
                      {servicesSection.explore}
                      <Icon name="down" size={18} />
                    </a>
                    {linked && (
                      <a className="inline-link" href={servicePath(language, s.id)}>
                        {isArabic ? 'تفاصيل الخدمة' : 'Service details'}
                        <Icon name="diagonal" className="rtl-flip" size={16} />
                      </a>
                    )}
                    <button
                      className="service-brief"
                      aria-haspopup="dialog"
                      onClick={(e) => inquire(e.currentTarget, { id: s.id })}
                    >
                      {isArabic ? 'ناقش مشروعك' : 'Discuss a project'}
                      <Icon name="diagonal" className="rtl-flip" size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="builds" className="builds chapter" data-choice={tier} data-category={key}>
        <div className="container">
          <div className="folio mono">05 / 09</div>
          <div className="spread-head">
            <h2 className="display">{serviceExplorer.join(' ')}</h2>
            <label className="build-select">
              <Icon name={selected.icon} />
              <select
                value={key}
                aria-label={labels.chooseCategory}
                onChange={(e) => select(Number(e.target.value))}
              >
                {services.map((s, i) => (
                  <option key={s.id} value={i}>
                    {s.title}
                  </option>
                ))}
              </select>
              <Icon name="chevron" size={16} />
            </label>
          </div>
          {linked && !interactive && (
            <div className="static-catalog">
              {categories.map((category, i) => (
                <section key={category.id} id={category.id}>
                  <h3>
                    <a href={servicePath(language, category.id)}>{services[i].title}</a>
                  </h3>
                  <ul>
                    {category.packages.map((p) => (
                      <li key={p.id}>{p.name}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
          <div className="build-picker">
            <div className="cartridges" role="group" aria-label={labels.buildPackages}>
              {current.packages.map((p, i) => (
                <button
                  key={p.id}
                  className="cartridge"
                  aria-pressed={tier === i}
                  onClick={() => chooseTier(i)}
                >
                  <span className="cassette-face">
                    <span className="mono">0{i + 1}</span>
                    <span>{p.name}</span>
                    <Icon name={tier === i ? 'check' : 'arrow'} className="rtl-flip" />
                  </span>
                </button>
              ))}
            </div>
            <article className="build-copy" key={item.id} aria-live="polite">
              <div className="micro">{labels.bestFor}</div>
              <h3>{item.bestFor}</h3>
              <p>{labels.launchCare}</p>
              <p>{item.launchCare}</p>
              {item.domainIncluded && (
                <small>
                  <Icon name="domain" size={17} />
                  {labels.domainBadge}
                </small>
              )}
              <div className="action-line">
                <button
                  className="solid"
                  onClick={(e) => {
                    trigger.current = e.currentTarget
                    setScope(true)
                  }}
                  aria-haspopup="dialog"
                >
                  {labels.viewScope}
                  <Icon name="plus" size={18} />
                </button>
                <button
                  className="inline-link"
                  aria-haspopup="dialog"
                  onClick={(e) => inquire(e.currentTarget, selection)}
                >
                  {isArabic ? 'ناقش هذه الباقة' : 'Discuss this package'}
                  <Icon name="diagonal" className="rtl-flip" />
                </button>
                <a
                  className="quick-message"
                  href={siteConfig.whatsappUrl + '?text=' + encodeURIComponent(message)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="whatsapp" />
                  {labels.ask}
                </a>
              </div>
            </article>
          </div>
          {scope && (
            <Scope
              start={() => {
                setScope(false)
                inquire(trigger.current, selection)
              }}
              item={item}
              labels={labels}
              trigger={trigger}
              close={() => setScope(false)}
            />
          )}
          <button
            className="disclose"
            aria-expanded={compare}
            aria-controls="comparison"
            onClick={() => setCompare(!compare)}
          >
            {isArabic ? 'مقارنة الباقات' : 'Compare packages'}
            <Icon name={compare ? 'close' : 'plus'} />
          </button>
          <div id="comparison" hidden={!compare} className="comparison">
            {current.packages.map((p, i) => (
              <article key={p.id}>
                <h3>{p.name}</h3>
                <p>{p.bestFor}</p>
                <strong>{labels.launchCare}</strong>
                <p>{p.launchCare}</p>
                <button
                  className="inline-link"
                  onClick={(e) => {
                    trigger.current = e.currentTarget
                    chooseTier(i)
                    setScope(true)
                  }}
                >
                  {labels.viewScope}
                  <Icon name="plus" size={18} />
                </button>
              </article>
            ))}
          </div>
          <details
            ref={details}
            className="catalog"
            onToggle={(e) => {
              if (e.currentTarget.open) setCatalog(true)
            }}
          >
            <summary className="disclose">
              {isArabic ? 'كل الباقات والدعم بعد الإطلاق' : 'All packages & ongoing support'}
              <Icon name="plus" />
            </summary>
            {catalog && <Packages />}
          </details>
        </div>
      </section>
    </>
  )
}
