import { Icon } from './Icon'
import { ProjectCaption } from './ProjectCaption'
import { clayProject } from '../data/projects'
import { siteContent } from '../data/siteContent'
import { useLocale } from '../i18n/locale-context'

export function Hero({ onOpen }) {
  const { language } = useLocale()
  const copy = siteContent[language].hero
  const { cover, wideCover } = clayProject

  return (
    <section className="container hero" id="hero" aria-labelledby="hero-title">
      <div className="hero-heading">
        <h1 id="hero-title">{copy.title[0]}<br />{copy.title[1]}<br /><span>{copy.title[2]}</span></h1>
        <div className="hero-aside">
          <p>{copy.lead}</p>
          <a className="text-link" href="#work">{copy.work} <Icon name="down" size={17} /></a>
        </div>
      </div>
      <figure>
        <picture className="hero-picture">
          <source media="(min-width: 760px)" srcSet={wideCover.src} width={wideCover.width} height={wideCover.height} />
          <img src={cover.src} width={cover.width} height={cover.height} alt={cover.alt[language]} fetchPriority="high" />
        </picture>
        <ProjectCaption project={clayProject} onOpen={onOpen} featured />
      </figure>
    </section>
  )
}
