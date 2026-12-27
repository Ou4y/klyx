import { useEffect, useRef } from 'react'

// Track real document position. Nothing intercepts a wheel, scroll bar or page key.
export function useTravel(onMove) {
  const ref = useRef(null)
  const callback = useRef(onMove)
  useEffect(() => {
    callback.current = onMove
  })
  useEffect(() => {
    const node = ref.current
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let near = false,
      frame = 0
    function draw() {
      frame = 0
      const { height, top } = node.getBoundingClientRect()
      const h = window.innerHeight
      const clamp = (n) => Math.min(1, Math.max(0, n))
      const progress = clamp((h - top) / (h + height))
      const pinned = clamp(-top / Math.max(1, height - h))
      callback.current?.(progress, pinned, reduce.matches, node)
    }
    function schedule() {
      if (near && !frame) frame = requestAnimationFrame(draw)
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting
        schedule()
      },
      { rootMargin: '180px' },
    )
    const ro = new ResizeObserver(schedule)
    io.observe(node)
    ro.observe(node)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    reduce.addEventListener('change', schedule)
    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      reduce.removeEventListener('change', schedule)
    }
  }, [])
  return ref
}
