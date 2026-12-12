import { useEffect } from 'react'
import { getMediaQuery, subscribeToMediaQuery } from '../utils/browser'

const revealTargets = [
  '.section-heading:not(.heading-with-note)',
  '.heading-with-note > *',
  '.work-grid .project-image',
  '.work-grid .work-caption > div',
  '.services-list details',
  '.faq-item',
  '.audience-shortcuts',
  '.service-explorer-item',
  '.steps li > div',
  '.partnership-details > *',
  '.contact-intro',
  '.contact-brief',
].join(', ')

export function useScrollReveal(mainRef) {
  useEffect(() => {
    const motion = getMediaQuery('(prefers-reduced-motion: no-preference)')
    if (!motion || !window.IntersectionObserver) return

    // Animate once on entry, keeping the resting layout visible even if observation fails.
    const targets = mainRef.current.querySelectorAll(revealTargets)
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        target.classList.add('scroll-reveal')
        observer.unobserve(target)
      }
    })
    const syncPreference = () => {
      observer.disconnect()
      for (const target of targets) {
        if (motion.matches) observer.observe(target)
        else target.classList.remove('scroll-reveal')
      }
    }
    syncPreference()
    const unsubscribe = subscribeToMediaQuery(motion, syncPreference)
    return () => {
      unsubscribe()
      observer.disconnect()
    }
  }, [mainRef])
}
