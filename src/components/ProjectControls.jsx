import { siteContent } from '../data/siteContent'
import { useLocale } from '../i18n/locale-context'
import { Icon } from './Icon'

export function ProjectControls({ index, count, onStep, loop = false }) {
  const { language } = useLocale()
  const copy = siteContent[language].work
  return (
    <div className="project-controls">
      <span className="mono" dir="ltr">{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
      <button type="button" aria-label={copy.prev} disabled={!loop && !index} onClick={() => onStep(-1)}>
        <Icon name="arrow" size={23} className="rtl-flip" />
      </button>
      <button type="button" aria-label={copy.next} disabled={!loop && index === count - 1} onClick={() => onStep(1)}>
        <Icon name="arrow" size={23} className="rtl-flip" />
      </button>
    </div>
  )
}
