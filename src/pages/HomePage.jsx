import { useCallback, useRef, useState } from 'react'
import { Brands } from '../components/Brands'
import { StudioReel } from '../components/StudioReel'
import { Contact } from '../components/Contact'
import { Faq } from '../components/Faq'
import { FeaturedWork } from '../components/FeaturedWork'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { Hero } from '../components/Hero'
import { Packages } from '../components/Packages'
import { Partnership } from '../components/Partnership'
import { ProjectDialog } from '../components/ProjectDialog'
import { ReliabilityBoundary } from '../components/ReliabilityBoundary'
import { Services } from '../components/Services'
import { StructuredData } from '../components/StructuredData'
import { useInitialAnchor } from '../hooks/useInitialAnchor'
import { useRouteMeta } from '../hooks/useRouteMeta'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { siteMeta } from '../config/site'
import { useLocale } from '../i18n/locale-context'

export function HomePage() {
  const { language } = useLocale()
  const mainRef = useRef(null)
  const [project, setProject] = useState(null)
  const projectTriggerRef = useRef(null)
  const closeProject = useCallback(() => setProject(null), [])
  const openProject = (selection, trigger) => {
    projectTriggerRef.current = trigger
    setProject(selection)
  }

  useRouteMeta({ title: siteMeta.titles[language], description: siteMeta.descriptions[language], path: '/', language })
  useInitialAnchor()
  useScrollReveal(mainRef)

  return (
    <>
      <StructuredData />
      <Header />
      <main id="main-content" ref={mainRef} tabIndex="-1">
        <Hero onOpen={openProject} />
        <ReliabilityBoundary fallback={null}>
          <FeaturedWork onOpen={openProject} />
        </ReliabilityBoundary>
        <ReliabilityBoundary fallback={null}>
          <StudioReel onOpen={openProject} dialogOpen={Boolean(project)} />
        </ReliabilityBoundary>
        <Brands onOpen={openProject} />
        <Services />
        <Packages />
        <ReliabilityBoundary fallback={null}>
          <Partnership />
        </ReliabilityBoundary>
        <Faq />
        <Contact />
      </main>
      <Footer />
      {project && <ProjectDialog project={project} onClose={closeProject} returnFocusRef={projectTriggerRef} />}
    </>
  )
}
