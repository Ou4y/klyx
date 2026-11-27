import { useLayoutEffect } from 'react'
import { focusWithoutScroll } from '../utils/browser'

const focusableSelector = 'a[href], button:not([disabled]), [tabindex="0"]'

export function useFocusTrap({ containerRef, onClose, returnFocusRef }) {
  useLayoutEffect(() => {
    const container = containerRef.current
    const returnFocusElement = returnFocusRef.current
    const background = [document.getElementById('root'), document.querySelector('.skip-link')].filter(Boolean)
    const previouslyInert = background.map((element) => element.inert)

    const focusable = () => [...container.querySelectorAll(focusableSelector)]
      .filter((element) => element.getClientRects().length > 0)

    focusWithoutScroll(focusable()[0])
    background.forEach((element) => { element.inert = true })
    document.documentElement.classList.add('modal-open')

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }

      if (event.key !== 'Tab') return
      const elements = focusable()
      const first = elements[0]
      const last = elements[elements.length - 1]
      const active = document.activeElement

      if (event.shiftKey && (active === first || !container.contains(active))) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && (active === last || !container.contains(active))) {
        event.preventDefault()
        first?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.documentElement.classList.remove('modal-open')
      background.forEach((element, index) => { element.inert = previouslyInert[index] })
      focusWithoutScroll(returnFocusElement)
    }
  }, [containerRef, onClose, returnFocusRef])
}
