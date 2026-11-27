import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { useRouteMeta } from '../hooks/useRouteMeta'
import { Icon } from '../components/Icon'
import { routeContent } from '../data/routeContent'
import { useLocale } from '../i18n/locale-context'
import { siteMeta } from '../config/site'

export function NotFoundPage() {
  const { language } = useLocale()
  const copy = routeContent[language].notFound
  useRouteMeta({
    title: `${language === 'ar' ? 'الصفحة غير موجودة' : 'Page not found'} — KLYX`,
    description: siteMeta.descriptions[language],
    path: window.location.pathname,
    language,
    indexable: false,
  })

  return (
    <>
      <Header />
      <main id="main-content" className="container not-found section" tabIndex="-1">
        <p className="not-found-code" aria-hidden="true">404</p>
        <h1>{copy.title}</h1>
        <p>{copy.text}</p>
        <a className="text-link" href="/">{copy.back} <Icon name="diagonal" size={18} className="rtl-flip" /></a>
      </main>
      <Footer />
    </>
  )
}
