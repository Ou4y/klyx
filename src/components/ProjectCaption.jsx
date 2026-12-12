import { siteContent } from '../data/siteContent'
import { useLocale } from '../i18n/locale-context'
import { Icon } from './Icon'

export function ProjectCaption({ project, onOpen }) {
  const { language } = useLocale()
  const copy = siteContent[language].work

  return (
    <figcaption className="work-caption">
      <div>
        <strong><bdi>{project.name}</bdi></strong>
        <small>{project.credit[language]}</small>
      </div>
      <button
        className="text-link"
        type="button"
        aria-label={copy.viewProject(project.name)}
        aria-haspopup="dialog"
        onClick={(event) => onOpen(project, event.currentTarget)}
      >
        {copy.view} <Icon name="diagonal" size={17} className="rtl-flip" />
      </button>
    </figcaption>
  )
}
