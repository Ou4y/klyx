import { useCallback, useRef, useState } from 'react'
import { siteContent } from '../data/siteContent'
import { useActiveSection } from '../hooks/useActiveSection'
import { useTheme } from '../hooks/useTheme'
import { useLocale } from '../i18n/locale-context'
import { focusWithoutScroll, requestFrame, scrollElementIntoView } from '../utils/browser'
import { Icon } from './Icon'
import { Modal } from './Modal'
import { WhatsAppAction } from './WhatsAppAction'

const activeSectionIds = ['work', 'reel', 'brands', 'services', 'packages', 'how-we-work', 'faq', 'contact']

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const { theme, toggleTheme } = useTheme()
  const { language, toggleLanguage } = useLocale()
  const { navigation, header: copy } = siteContent[language]
  const { activeSectionId, activateFromLink } = useActiveSection(activeSectionIds)

  const primaryLinks = navigation.filter(({ href }) => !['/#brands', '/#how-we-work', '/#contact'].includes(href))
  const dark = theme === 'dark'
  const logo = dark ? '/brand/klyx-wordmark-light.svg' : '/brand/klyx-wordmark-dark.svg'

  const followLink = (event, href) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    const destination = new URL(href, window.location.href)
    const target = destination.pathname === window.location.pathname
      ? document.getElementById(destination.hash.slice(1))
      : null

    closeMenu()
    if (!target) return

    activateFromLink(event, href)
    event.preventDefault()
    if (destination.hash !== window.location.hash) window.history.pushState(null, '', destination.hash)
    requestFrame(() => {
      const heading = target.querySelector('h1, h2') || target
      heading.tabIndex = -1
      focusWithoutScroll(heading)
      scrollElementIntoView(target, { block: 'start' })
    })
  }

  return (
    <>
      <header className="container site-header">
        <a className="brand-link" href="/" aria-label={copy.home}>
          <img src={logo} width="620" height="180" alt="KLYX" />
        </a>
        <nav className="main-navigation" aria-label={copy.primaryNav}>
          {primaryLinks.map(({ href, label }) => (
            <a key={href} href={href} onClick={(event) => followLink(event, href)}
              aria-current={href.endsWith(`#${activeSectionId}`) ? 'location' : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button type="button" onClick={toggleLanguage} lang={language === 'en' ? 'ar' : 'en'} aria-label={copy.languageLabel}>
            {copy.language}
          </button>
          <button type="button" onClick={toggleTheme} aria-label={dark ? copy.themeLight : copy.themeDark}>
            <Icon name={dark ? 'sun' : 'moon'} />
          </button>
          <a className="header-contact" href="/#contact" onClick={(event) => followLink(event, '/#contact')}>
            {siteContent[language].hero.contact} <Icon name="diagonal" className="rtl-flip" size={18} />
          </a>
        </div>
        <button
          ref={menuButtonRef}
          className="menu-button" aria-label={copy.menu}
          type="button"
          aria-haspopup="dialog"
          aria-controls={menuOpen ? 'site-menu' : undefined}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <span>{copy.menu}</span> <Icon name="menu" size={24} />
        </button>
      </header>

      {menuOpen && (
        <Modal
          id="site-menu"
          label={copy.navDialog}
          variant="menu-layer"
          onClose={closeMenu}
          returnFocusRef={menuButtonRef}
          closeLabel={copy.closeMenu}
          toolbarClassName="container menu-header"
          toolbar={<img className="menu-wordmark" src={logo} width="620" height="180" alt="KLYX" />}
        >
          <nav className="container menu-links" aria-label={copy.primaryNav}>
            {navigation.map((item) => (
              <a
                aria-current={item.href.endsWith(`#${activeSectionId}`) ? 'location' : undefined}
                key={item.href}
                href={item.href}
                onClick={(event) => followLink(event, item.href)}
              >
                {item.label} <Icon name="diagonal" size={24} className="rtl-flip" />
              </a>
            ))}
          </nav>
          <div className="container menu-preferences">
            <button className="text-link" type="button" aria-label={copy.languageLabel} onClick={toggleLanguage} lang={language === 'en' ? 'ar' : 'en'}>
              {copy.language}
            </button>
            <button className="text-link" type="button" onClick={toggleTheme} aria-label={dark ? copy.themeLight : copy.themeDark}>
              <Icon name={dark ? 'sun' : 'moon'} size={19} />
              {dark ? copy.themeLight : copy.themeDark}
            </button>
            <WhatsAppAction />
          </div>
        </Modal>
      )}
    </>
  )
}
