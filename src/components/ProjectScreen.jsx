import { useLocale } from '../i18n/locale-context'

export function ProjectScreen({ project }) {
  const { language } = useLocale()
  const screen = project.evidence.find(image => image.language === language) || project.evidence[0]
  return (
    <img className="project-screen" src={screen.src} width={screen.width} height={screen.height}
      alt={screen.alt[language]} decoding="async" loading="lazy" />
  )
}
