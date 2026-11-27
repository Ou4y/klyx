import { siteContent } from '../data/siteContent'
import { useLocale } from '../i18n/locale-context'
import { Icon } from './Icon'
import { Modal } from './Modal'

export function ProjectDialog({ project, onClose, returnFocusRef }) {
  const { language } = useLocale()
  const copy = siteContent[language].work
  const paired = project.evidence.length > 1

  return (
    <Modal
      id="project-dialog"
      labelledBy="project-title"
      variant={paired ? 'case-layer case-layer--paired' : 'case-layer'}
      onClose={onClose}
      returnFocusRef={returnFocusRef}
    >
      <div className="case-close">
        <button className="icon-button" type="button" aria-label={copy.close} onClick={onClose}>
          <Icon name="close" size={24} />
        </button>
      </div>
      <div className="case-content">
        <p className="case-credit mono">{project.credit[language]}</p>
        <h2 id="project-title"><bdi>{project.name}</bdi></h2>
        <p>{project.description[language]}</p>
        {project.websiteUrl && (
          <a className="text-link case-visit" href={project.websiteUrl} target="_blank" rel="noopener noreferrer">
            {copy.visit} <Icon name="diagonal" size={17} className="rtl-flip" />
          </a>
        )}
        <div className={paired ? 'case-evidence case-evidence--paired' : 'case-evidence'}>
          {project.evidence.map((image) => (
            <figure key={image.src}>
              <img src={image.src} width={image.width} height={image.height} alt={image.alt[language]} decoding="async" />
              <figcaption>
                <a className="text-link" href={image.src} target="_blank" rel="noopener noreferrer" aria-label={copy.viewEvidence(image.caption[language])}>
                  {image.caption[language]} <Icon name="diagonal" size={15} className="rtl-flip" />
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </Modal>
  )
}
