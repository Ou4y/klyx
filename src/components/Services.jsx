import { siteContent } from '../data/siteContent'
import { useLocale } from '../i18n/locale-context'
import { Icon } from './Icon'

export function Services() {
  const { language } = useLocale()
  const { services, servicesSection: copy } = siteContent[language]

  return (
    <section className="section on-paper" id="services" aria-labelledby="services-title">
      <div className="container">
        <h2 className="section-heading" id="services-title">{copy.title[0]} <br />{copy.title[1]}</h2>
        <div className="disclosures services-list">
          {services.map((service, index) => (
            <details key={service.id} open={index === 0}>
              <summary>{service.title} <Icon name="plus" /></summary>
              <div className="service-description">
                <p>{service.summary}</p>
                <ul className="check-list">
                  {service.items.map((item) => <li key={item}><Icon name="check" size={17} /><span>{item}</span></li>)}
                </ul>
                <a className="text-link" href={`#${service.id}`}>
                  {copy.explore} <Icon name="diagonal" size={17} className="rtl-flip" />
                </a>
              </div>
            </details>
          ))}
        </div>
        <p className="section-note">{copy.scope}</p>
      </div>
    </section>
  )
}
