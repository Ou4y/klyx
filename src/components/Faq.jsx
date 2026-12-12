import { useState } from 'react'
import { siteContent } from '../data/siteContent'
import { useLocale } from '../i18n/locale-context'
import { Icon } from './Icon'

export function Faq() {
  const [openIndex, setOpenIndex] = useState(0)
  const { language } = useLocale()
  const copy = siteContent[language].faq

  return (
    <section className="section on-paper faq" id="faq" aria-labelledby="faq-title">
      <div className="container">
        <h2 className="section-heading" id="faq-title">{copy.title}</h2>
        <div className="disclosures">
          {copy.items.map((faq, index) => {
            const isOpen = openIndex === index
            const buttonId = `faq-button-${index}`
            const panelId = `faq-panel-${index}`
            return (
              <article className="faq-item" key={buttonId}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  >
                    {faq.question}
                    <Icon name="plus" />
                  </button>
                </h3>
                <div
                  className="faq-answer"
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  aria-hidden={!isOpen}
                  inert={!isOpen}
                >
                  <div className="faq-answer-content"><p>{faq.answer}</p></div>
                </div>
              </article>
            )
          })}
        </div>
        <p className="section-note">{copy.intro}</p>
        <a className="text-link" href="#contact">{copy.ask} <Icon name="diagonal" size={17} className="rtl-flip" /></a>
      </div>
    </section>
  )
}
