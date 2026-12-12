import { siteContent } from '../data/siteContent'
import { useLocale } from '../i18n/locale-context'
import { Icon } from './Icon'

export function Partnership() {
  const { language } = useLocale()
  const { partnership: copy, contact } = siteContent[language]

  return (
    <section className="section on-paper partnership" id="how-we-work" aria-labelledby="partnership-title">
      <div className="container" id="process">
        <h2 className="section-heading" id="partnership-title">{copy.heading[0]} <br />{copy.heading[1]}</h2>
        <ol className="steps">
          {contact.steps.map((step) => (
            <li key={step.number}>
              <span className="mono" aria-hidden="true">{step.number}</span>
              <div><h3>{step.title}</h3><p>{step.text}</p></div>
            </li>
          ))}
        </ol>

        <div className="partnership-details">
          <div>
            <h3>{copy.title}</h3>
            <p>{copy.intro}</p>
            <ul className="check-list">
              {copy.principles.map((principle) => (
                <li key={principle}><Icon name="check" size={17} /><span>{principle}</span></li>
              ))}
            </ul>
          </div>
          <aside aria-labelledby="managed-title">
            <h3 id="managed-title">{copy.cardTitle}</h3>
            <ul className="check-list">
              {copy.standard.map((item) => <li key={item}><Icon name="check" size={17} /><span>{item}</span></li>)}
            </ul>
            <p>{copy.note}</p>
          </aside>
        </div>
      </div>
    </section>
  )
}
