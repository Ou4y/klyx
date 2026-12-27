import { casePath } from './routes'
import { useState } from 'react'
import { Modal } from '../components/Modal'
import { Icon } from '../components/Icon'
import { useLocale } from '../i18n/locale-context'
import { siteContent } from '../data/siteContent'

export function CaseStudy({ linked, project, onClose, returnFocusRef, onInquire }) {
  const { language, isArabic } = useLocale()
  const copy = siteContent[language].work
  const [index, setIndex] = useState(0)
  const [failed, setFailed] = useState(null)
  const [zoom, setZoom] = useState(false)
  const images = project.screens
    ? project.screens[language].map(([src, label]) => ({ src, label, alt: project.name + ' · ' + label }))
    : [
        {
          src: project.homepage,
          alt: copy.homepage(project.name),
          label: isArabic ? 'الرئيسية' : 'Homepage',
        },
        ...project.evidence
          .filter((image) => image.src !== project.homepage)
          .map((image) => ({
            src: image.src,
            alt: image.alt[language],
            label: image.language
              ? image.language.toUpperCase() + (isArabic ? ' · المنتج' : ' · Product')
              : isArabic
                ? 'التفاصيل'
                : 'Details',
          })),
      ]
  const image = images[index]
  return (
    <Modal
      id="project-dialog"
      labelledBy="project-title"
      variant="case-layer field-case"
      onClose={onClose}
      returnFocusRef={returnFocusRef}
      closeLabel={copy.close}
      toolbarClassName="case-close"
      toolbar={<span className="mono">{copy.view}</span>}
    >
      <div className={'case-content' + (project.screens ? ' desktop-project' : '')}>
        <h2 id="project-title">
          <bdi>{project.name}</bdi>
        </h2>
        <div className="case-summary">
          <p className="case-credit mono">{project.credit[language]}</p>
          <p>{project.description[language]}</p>
          <button className="solid case-brief" aria-haspopup="dialog" onClick={onInquire}>
            {isArabic ? 'ناقش مشروعًا مشابهًا' : 'Discuss a similar project'}
            <Icon name="diagonal" className="rtl-flip" />
          </button>
          {linked && (
            <a className="inline-link full-case" href={casePath(language, project.id)}>
              {isArabic ? 'تفاصيل المشروع' : 'Full case study'}
              <Icon name="diagonal" className="rtl-flip" size={17} />
            </a>
          )}
          {project.websiteUrl && (
            <a
              className="primary-link case-visit"
              href={project.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {copy.visit}
              <Icon name="diagonal" size={20} className="rtl-flip" />
            </a>
          )}
        </div>
        <div className="case-preview">
          {images.length > 1 && (
            <div className="case-tabs">
              {images.map((option, i) => (
                <button
                  key={option.src}
                  type="button"
                  aria-pressed={i === index}
                  onClick={() => {
                    setZoom(false)
                    setIndex(i)
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
          {project.screens && failed !== image.src && (
            <button type="button" className="project-zoom" onClick={() => setZoom(!zoom)} aria-pressed={zoom}>
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                stroke="currentColor"
                strokeWidth="1.8"
                fill="none"
              >
                <circle cx="10.5" cy="10.5" r="7.5" />
                <path d="m16 16 5 5M7 10.5h7" />
                {!zoom && <path d="M10.5 7v7" />}
              </svg>
              {isArabic ? (zoom ? 'تصغير' : 'تكبير') : zoom ? 'Zoom out' : 'Zoom in'}
            </button>
          )}
          {failed === image.src ? (
            <p role="status" className="capture-error">
              {image.alt} · {isArabic ? 'تعذّر تحميل الصورة.' : 'This image couldn’t load.'}
              <button type="button" className="inline-link" onClick={() => setFailed(null)}>
                {isArabic ? 'حاول مرة أخرى' : 'Try again'}
              </button>
            </p>
          ) : project.screens ? (
            <div className="desktop-window" data-zoom={zoom}>
              <button
                type="button"
                aria-label={isArabic ? (zoom ? 'تصغير' : 'تكبير') : zoom ? 'Zoom out' : 'Zoom in'}
                aria-pressed={zoom}
                onClick={() => setZoom(!zoom)}
              >
                <img src={image.src} onError={() => setFailed(image.src)} alt={image.alt} />
              </button>
            </div>
          ) : (
            <div className="case-handset">
              <img src={image.src} onError={() => setFailed(image.src)} alt={image.alt} key={image.src} />
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
