import { siteConfig } from '../config/site'
import { SocialLinks } from './SocialLinks'
import { siteContent } from '../data/siteContent'
import { useLocale } from '../i18n/locale-context'

export function Footer() {
  const { language } = useLocale()
  const { navigation, footer: copy, header } = siteContent[language]

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <p>{copy.tagline}<br />{header.location}</p>
            <SocialLinks compact />
          </div>
          <nav aria-label={copy.navigate}>
            {navigation.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}
          </nav>
          <div className="footer-contact">
            <a href={siteConfig.whatsappUrl} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a href={siteConfig.telUrl}>{copy.call}</a>
            {siteConfig.email && <a href={`mailto:${siteConfig.email}`} dir="ltr">{siteConfig.email}</a>}
          </div>
        </div>
        <a href="/" className="footer-brand" aria-label={copy.home}>
          <img src="/brand/klyx-wordmark-light.svg" width="620" height="180" alt="KLYX" loading="lazy" />
        </a>
        <div className="footer-legal">
          <a href="/privacy">{copy.privacy}</a>
          <a href="/terms">{copy.terms}</a>
          <span>© {new Date().getFullYear()} KLYX. {copy.rights}</span>
        </div>
      </div>
    </footer>
  )
}
