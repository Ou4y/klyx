import { useState, useRef } from 'react'
import { useLocale } from '../i18n/locale-context'
import { siteConfig } from '../config/site'
import { siteContent } from '../data/siteContent'
import { Icon } from '../components/Icon'
import { SocialLinks } from '../components/SocialLinks'

import { Modal } from '../components/Modal'
import { useTravel } from './motion'

export function Process({ interactive }) {
  const { language, isArabic } = useLocale()
  const { partnership: p, contact } = siteContent[language]
  const [stage, setStage] = useState(0)
  const manual = useRef(false)

  const timeline = useTravel((progress, pinned, reduce, node) => {
    if (reduce) return
    const fixed = getComputedStyle(node.firstElementChild).position === 'sticky'
    if (!fixed && manual.current && progress > 0.1 && progress < 0.9) return
    manual.current = false
    const top = matchMedia('(max-width:740px)').matches
      ? document.querySelector('.scene-window').getBoundingClientRect().bottom
      : 0
    const fraction = fixed
      ? pinned
      : (top - node.getBoundingClientRect().top) / Math.max(1, node.offsetHeight * 0.62)
    const next = Math.max(0, Math.min(2, (fraction - 0.07) / 0.43))
    setStage(Math.round(next))
    const level = next.toFixed(4)
    if (node.dataset.assembly !== level) node.dataset.assembly = level
  })
  function jump(i) {
    const node = timeline.current
    const fixed = getComputedStyle(node.firstElementChild).position === 'sticky'
    if (fixed) {
      window.scrollTo({
        top:
          window.scrollY +
          node.getBoundingClientRect().top +
          (node.offsetHeight - innerHeight) * [0.04, 0.5, 0.96][i],
        behavior: 'instant',
      })
    } else manual.current = true
    setStage(i)
    node.setAttribute('data-assembly', String(i))
  }
  return (
    <section className="process chapter" data-choice={stage} id="how-we-work">
      <div ref={timeline} className="timeline">
        <div className="container duette assembly">
          <div className="process-steps">
            <div className="folio mono">06 / 09</div>
            <h2 className="display">{p.heading.join(' ')}</h2>
            <div className="steps-dial">
              {contact.steps.map((s, i) => (
                <button
                  disabled={!interactive}
                  key={s.number}
                  aria-pressed={stage === i}
                  onClick={() => jump(i)}
                >
                  <span className="mono">{s.number}</span>
                  <span>
                    <strong>{s.title}</strong>
                    <small>{s.text}</small>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <details className="container terms-notes">
        <summary className="disclose">
          {p.title}
          <Icon name="plus" />
        </summary>
        <div className="duette">
          <div>
            <h3>{p.intro}</h3>
            <ul>
              {p.principles.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>{p.cardTitle}</h3>
            <ul>
              {p.standard.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p>{p.note}</p>
          </div>
        </div>
      </details>
      <a href="#faq" className="container inline-link next-faq">
        {isArabic ? 'الأسئلة الشائعة' : 'Frequently asked questions'}
        <Icon name="down" size={18} />
      </a>
    </section>
  )
}

export function Questions({ interactive }) {
  const { language, isArabic } = useLocale()
  const copy = siteContent[language].faq
  const [active, setActive] = useState(-1)
  const [query, setQuery] = useState('')
  const found = copy.items
    .map((q, i) => ({ ...q, i }))
    .filter((q) => (q.question + ' ' + q.answer).toLowerCase().includes(query.trim().toLowerCase()))
  const label = isArabic ? 'ابحث في الأسئلة' : 'Search questions'
  return (
    <section id="faq" className="questions chapter" data-choice={active + 1}>
      <div className="container duette">
        <div className="question-sign">
          <div className="folio mono">07 / 09</div>
          <h2 className="display">{copy.title}</h2>
        </div>
        <div className="answers">
          <label className="search-box">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
            <input
              type="search"
              aria-label={label}
              placeholder={label}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setActive(-1)
              }}
            />
          </label>
          {found.map(({ question, answer, i }) => (
            <article key={i} className="answer" data-show={i === active}>
              <h3>
                <button
                  disabled={!interactive}
                  aria-expanded={!interactive || i === active}
                  aria-controls={'answer-' + i}
                  onClick={() => setActive(i === active ? -1 : i)}
                >
                  <span className="mono">0{i + 1}</span>
                  <span>{question}</span>
                  <Icon name="plus" size={22} />
                </button>
              </h3>
              <div id={'answer-' + i} aria-hidden={interactive && i !== active}>
                <p>{answer}</p>
              </div>
            </article>
          ))}
          {!found.length && (
            <button className="disclose" onClick={() => setQuery('')}>
              {isArabic ? 'لا توجد نتائج. اعرض الكل' : 'No matches. Show all questions'}
              <Icon name="close" />
            </button>
          )}
          <a className="inline-link" href="#contact">
            {copy.ask}
            <Icon name="diagonal" className="rtl-flip" />
          </a>
        </div>
      </div>
    </section>
  )
}

export function Invitation({ intent, trigger, closeBrief, inquire }) {
  const { language, isArabic } = useLocale()
  const { contact, services: base } = siteContent[language]
  const services = [
    ...base.map((s) =>
      s.id === 'internal-tools' ? { ...s, title: isArabic ? 'أنظمة الأعمال' : 'Business systems' } : s,
    ),
    {
      id: 'erp',
      title: isArabic ? 'تخطيط موارد المؤسسة · Odoo (شراكة مخططة)' : 'ERP · Odoo (planned partnership)',
    },
    {
      id: 'pos',
      title: isArabic
        ? 'نقاط البيع · Foodics (شراكة مخططة)'
        : 'Restaurant POS · Foodics (planned partnership)',
    },
  ]
  const [override, setOverride] = useState(null)
  const service = override?.source === intent ? override.id : intent?.id || ''
  const detail = service === intent?.id ? intent.package || intent.project || intent.platform : null
  const contextLabel = intent?.project
    ? isArabic
      ? 'مشروع مشابه لـ '
      : 'Similar to '
    : intent?.platform
      ? intent.upcoming
        ? isArabic
          ? 'شراكة قادمة · '
          : 'Upcoming partnership · '
        : isArabic
          ? 'المنصة · '
          : 'Platform · '
      : isArabic
        ? 'الباقة المختارة · '
        : 'Selected package · '
  const [goal, setGoal] = useState('')
  const [copied, setCopied] = useState(false)
  const [showEmail, setShowEmail] = useState(false)

  const name = services.find((s) => s.id === service)?.title
  const message = encodeURIComponent(
    [
      isArabic ? 'مرحبًا KLYX، أود مناقشة مشروع.' : 'Hello KLYX, I’d like to discuss a project.',
      name,
      detail && contextLabel + detail,
      goal.trim(),
    ]
      .filter(Boolean)
      .join('\n'),
  )
  const brief = isArabic ? 'ابدأ مشروعك' : 'Start a project'
  const email = 'mailto:' + siteConfig.email
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(siteConfig.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      setShowEmail(true)
    }
  }
  return (
    <section className="invitation chapter" id="contact">
      <div className="container duette">
        <div className="invite">
          <div className="folio mono">08 / 09</div>
          <h2 className="display">
            {contact.title[0]}
            <br />
            {contact.title[1]}
          </h2>
          <p className="invite-copy">{contact.intro}</p>
          <div className="action-line">
            <button aria-haspopup="dialog" className="solid" onClick={(e) => inquire(e.currentTarget)}>
              {brief}
              <Icon name="diagonal" className="rtl-flip" />
            </button>
            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-link"
            >
              <Icon name="whatsapp" />
              {contact.whatsapp}
            </a>
          </div>
          <div className="copy-line">
            <a href={email}>{siteConfig.email}</a>
            <button
              onClick={copyEmail}
              aria-label={isArabic ? 'انسخ البريد الإلكتروني' : 'Copy email address'}
            >
              {copied ? (
                <Icon name="check" />
              ) : (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <rect x="8" y="8" width="13" height="13" rx="2" />
                  <path d="M15 5V3H3v12h2" />
                </svg>
              )}
            </button>
            <span role="status">{copied ? (isArabic ? 'تم النسخ' : 'Copied') : ''}</span>
          </div>
          {showEmail && (
            <input
              aria-label={contact.email}
              value={siteConfig.email}
              readOnly
              onFocus={(e) => e.target.select()}
            />
          )}
          <a className="inline-link" href={siteConfig.telUrl}>
            {contact.call}
            <Icon name="phone" size={16} />
          </a>
          <SocialLinks />
        </div>
      </div>
      {intent && (
        <Modal
          id="new-project"
          variant="case-layer brief-layer"
          labelledBy="brief-title"
          onClose={closeBrief}
          returnFocusRef={trigger}
          closeLabel={isArabic ? 'إغلاق' : 'Close'}
          toolbarClassName="case-close"
          toolbar={<span className="mono">KLYX</span>}
        >
          <div className="scope-text">
            <h2 id="brief-title">{brief}</h2>
            <label>
              {isArabic ? 'ما الذي تحتاجه؟' : 'What do you need?'}
              <select
                tabIndex={0}
                value={service}
                onChange={(e) => setOverride({ source: intent, id: e.target.value })}
              >
                <option value="">{isArabic ? 'لست متأكدًا بعد' : 'Help me choose'}</option>
                {services.map((s) => (
                  <option value={s.id} key={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </label>
            {detail && (
              <p className="brief-context">
                {contextLabel}
                <bdi>{detail}</bdi>
              </p>
            )}
            <label>
              {isArabic ? 'ما الذي تريد تحقيقه؟ (اختياري)' : 'What would you like to achieve? (optional)'}
              <textarea
                tabIndex={0}
                value={goal}
                maxLength={700}
                rows="4"
                placeholder={
                  isArabic
                    ? 'أخبرنا عن نشاطك، وما تحتاجه والموعد المناسب لك.'
                    : 'Tell us about your business, what you want to change and your timing.'
                }
                onChange={(e) => setGoal(e.target.value)}
              />
            </label>
            <details>
              <summary tabIndex={0}>
                {contact.checklistTitle}
                <Icon name="plus" />
              </summary>
              <ul>
                {contact.checklist.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </details>
            <p className="draft-notice">
              {isArabic
                ? 'راجع مسودة الرسالة في التطبيق الذي تختاره قبل إرسالها.'
                : 'Review your draft in your chosen app before sending.'}
            </p>
            <div className="action-line">
              <a
                className="solid"
                target="_blank"
                rel="noopener noreferrer"
                href={siteConfig.whatsappUrl + '?text=' + message}
              >
                {contact.whatsapp}
                <Icon name="whatsapp" />
              </a>
              <a
                className="inline-link"
                href={email + '?subject=' + encodeURIComponent(brief) + '&body=' + message}
              >
                {contact.email}
                <Icon name="diagonal" className="rtl-flip" />
              </a>
            </div>
          </div>
        </Modal>
      )}
    </section>
  )
}
