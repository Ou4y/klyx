import { projects } from '../data/projects'
import { siteContent } from '../data/siteContent'
import { useLocale } from '../i18n/locale-context'
import { Icon } from './Icon'

export function Brands({ onOpen }) {
  const { language } = useLocale()
  const copy = siteContent[language].work
  return (
    <section id="brands" className="container section brands" aria-labelledby="brands-title">
      <h2 className="section-heading" id="brands-title">{copy.brands}</h2>
      <ul className="credits">
        {projects.map(project => (
          <li key={project.id}>
            <button type="button" aria-haspopup="dialog" onClick={event => onOpen(project, event.currentTarget)}>
              <img src={project.cover.src} width={project.cover.width} height={project.cover.height} alt="" loading="lazy" />
              <bdi>{project.name}</bdi>
              <span>{(project.scope ?? project.credit)[language]}</span>
              <Icon name="diagonal" size={26} className="rtl-flip" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
