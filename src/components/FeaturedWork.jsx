import { siteContent } from '../data/siteContent'
import { projects } from '../data/projects'
import { useLocale } from '../i18n/locale-context'
import { ProjectCaption } from './ProjectCaption'

export function FeaturedWork({ onOpen }) {
  const { language } = useLocale()
  const copy = siteContent[language].work

  return (
    <section className="container section work-section" id="work" aria-labelledby="work-title">
      <div className="section-heading heading-with-note">
        <h2 id="work-title">{copy.title[0]}<br />{copy.title[1]}</h2>
        <p>{copy.intro}</p>
      </div>

      <div className="work-grid">
        {projects.map((project) => (
          <figure className={`project project--${project.id}`} id={project.id} key={project.id}>
            <button
              type="button"
              className="project-image"
              aria-label={copy.openProject(project.name)}
              aria-haspopup="dialog"
              onClick={(event) => onOpen(project, event.currentTarget)}
            >
              <img
                src={project.cover.src}
                width={project.cover.width}
                height={project.cover.height}
                alt={project.cover.alt[language]}
                loading="lazy"
                decoding="async"
              />
            </button>
            <ProjectCaption project={project} onOpen={onOpen} />
          </figure>
        ))}
      </div>
    </section>
  )
}
