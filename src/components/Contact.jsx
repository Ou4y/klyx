import { siteConfig } from '../config/site'
import { Icon } from './Icon'
import { SocialLinks } from './SocialLinks'
import { siteContent } from '../data/siteContent'
import { useLocale } from '../i18n/locale-context'

export function Contact() {
  const { language } = useLocale()
  const copy = siteContent[language].contact

  return (
    <section className="container section contact" id="contact" aria-labelledby="contact-title">
      <h2 className="section-heading contact-title" id="contact-title">
        {copy.title.map((line) => <span key={line}>{line}</span>)}
      </h2>
      <p className="contact-intro">{copy.intro}</p>
      <div className="contact-links">
        <a className="text-link" href={siteConfig.whatsappUrl} target="_blank" rel="noopener noreferrer">
          {copy.whatsapp} <Icon name="diagonal" size={18} className="rtl-flip" />
        </a>
        {siteConfig.email && (
          <a className="text-link" href={`mailto:${siteConfig.email}`}>
            {copy.email} <Icon name="diagonal" size={18} className="rtl-flip" />
          </a>
        )}
        <a className="text-link" href={siteConfig.telUrl}>{copy.call} <Icon name="phone" size={18} /></a>
      </div>
      <SocialLinks />

      <aside className="contact-brief" aria-labelledby="brief-card-title">
        <h3 id="brief-card-title">{copy.checklistTitle}</h3>
        <ul>
          {copy.checklist.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </aside>
    </section>
  )
}
