import { siteContent } from '../data/siteContent'
import { projects } from '../data/projects'
import { useLocale } from '../i18n/locale-context'
import { Icon } from './Icon'
import { ProjectScreen } from './ProjectScreen'
import { ProjectCaption } from './ProjectCaption'

export function FeaturedWork({ onOpen }) {
  const { language } = useLocale()
  const copy = siteContent[language].work

  return (
    <section className="container section work-section" id="work" aria-labelledby="work-title">
      <div className="section-heading heading-with-note">
        <h2 id="work-title">{copy.title} <sup className="mono">({String(projects.length).padStart(2, '0')})</sup></h2>
        <a className="text-link reel-link" href="#reel"><Icon name="play" size={17} /> {copy.reel}</a>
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
              <img className="project-cover"
                src={project.wideCover?.src || project.cover.src}
                width={project.wideCover?.width || project.cover.width}
                height={project.wideCover?.height || project.cover.height}
                alt=""
                loading="lazy"
                decoding="async"
              />
              <ProjectScreen project={project} />
            </button>
            <ProjectCaption project={project} onOpen={onOpen} />
          </figure>
        ))}
      </div>
    </section>
  )
}
