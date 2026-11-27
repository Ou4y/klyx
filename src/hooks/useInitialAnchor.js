import { useEffect } from 'react'
import { cancelFrame, readHashId, requestFrame, scrollElementIntoView } from '../utils/browser'

export function useInitialAnchor() {
  useEffect(() => {
    const hash = window.location.hash
    const id = readHashId(hash)
    const target = id && document.getElementById(id)
    if (!target) return undefined

    let cancelled = false
    let frame
    const fontsReady = document.fonts?.ready || Promise.resolve()

    // Wait for the React destination and its final text layout before aligning the fragment.
    fontsReady.then(() => {
      if (cancelled || window.location.hash !== hash) return
      frame = requestFrame(() => scrollElementIntoView(target, { block: 'start', behavior: 'instant' }))
    })

    return () => {
      cancelled = true
      cancelFrame(frame)
    }
  }, [])
}
