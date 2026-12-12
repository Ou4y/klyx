import { siteContent } from '../data/siteContent'
import { useLocale } from '../i18n/locale-context'
import { Icon } from './Icon'
import { Modal } from './Modal'

export function ProjectDialog({ project, onClose, returnFocusRef }) {
  const { language } = useLocale()
  const copy = siteContent[language].work

  return (
    <Modal
      id="project-dialog"
      labelledBy="project-title"
      variant="case-layer"
      onClose={onClose}
      returnFocusRef={returnFocusRef}
      closeLabel={copy.close}
      toolbarClassName="case-close"
      toolbar={<span className="mono">{copy.view}</span>}
    >
      <div className="case-content">
        <h2 id="project-title"><bdi>{project.name}</bdi></h2>
        <div className="case-preview">
          <img src={project.homepage} alt={copy.homepage(project.name)} />
        </div>
        <div className="case-summary">
          <p className="case-credit mono">{project.credit[language]}</p>
          <p>{project.description[language]}</p>
          {project.websiteUrl && (
            <a className="primary-link case-visit" href={project.websiteUrl} target="_blank" rel="noopener noreferrer">
              {copy.visit} <Icon name="diagonal" size={20} className="rtl-flip" />
            </a>
          )}
        </div>
      </div>
    </Modal>
  )
}
