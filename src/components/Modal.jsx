import { useRef } from 'react'
import { createPortal } from 'react-dom'
import { useFocusTrap } from '../hooks/useFocusTrap'

export function Modal({ id, label, labelledBy, variant, onClose, returnFocusRef, children }) {
  const containerRef = useRef(null)
  useFocusTrap({ containerRef, onClose, returnFocusRef })

  return createPortal(
    <div className={`modal-layer ${variant}`} onClick={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <div id={id} ref={containerRef} className="modal-panel" role="dialog" aria-modal="true" aria-label={label} aria-labelledby={labelledBy}>
        {children}
      </div>
    </div>,
    document.body,
  )
}
