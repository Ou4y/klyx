import { useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { mediaQueryMatches } from '../utils/browser'
import { Icon } from './Icon'

export function Modal({ id, label, labelledBy, variant, onClose, returnFocusRef, closeLabel, toolbarClassName, toolbar, children }) {
  const containerRef = useRef(null)
  const layerRef = useRef(null)
  const exitRef = useRef(null)
  const dismiss = useCallback(() => {
    if (exitRef.current) return

    const layer = layerRef.current
    if (mediaQueryMatches('(prefers-reduced-motion: reduce)', true) || !layer?.animate) {
      onClose()
      return
    }

    const menu = variant === 'menu-layer'
    const panel = containerRef.current
    const timing = {
      duration: menu ? 180 : 220,
      easing: 'cubic-bezier(.4, 0, .6, 1)',
      fill: 'forwards',
    }
    const fade = layer.animate(menu
      ? [{ opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: 0 }]
      : [{ opacity: 1 }, { opacity: 0 }], timing)
    const animations = [fade]
    if (menu) {
      animations.push(panel.animate(
        [{ opacity: 1 }, { opacity: 0, offset: .55 }, { opacity: 0 }], timing,
      ))
    } else {
      animations.push(panel.animate(
        [{ transform: getComputedStyle(panel).transform }, { transform: 'translateY(18px)' }], timing,
      ))
    }
    exitRef.current = animations
    fade.onfinish = onClose
  }, [onClose, variant])

  useEffect(() => () => {
    exitRef.current?.forEach((animation) => {
      animation.onfinish = null
      animation.cancel()
    })
    exitRef.current = null
  }, [])

  useFocusTrap({ containerRef, onClose: dismiss, returnFocusRef })

  return createPortal(
    <div ref={layerRef} className={`modal-layer ${variant}`} onClick={(event) => {
      if (event.target === event.currentTarget) dismiss()
    }}>
      <div id={id} ref={containerRef} className="modal-panel" role="dialog" aria-modal="true" aria-label={label} aria-labelledby={labelledBy}>
        <div className={toolbarClassName}>
          {toolbar}
          <button type="button" className="icon-button" aria-label={closeLabel} onClick={dismiss}>
            <Icon name="close" size={24} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}
