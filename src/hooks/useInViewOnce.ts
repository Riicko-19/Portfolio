import { useEffect, useRef, useState } from 'react'
import { observeOnce } from '@/lib/inview'
import { onReveal } from '@/lib/introGate'

/**
 * Returns a ref to attach and a flag that flips true the first time the element
 * scrolls into view. It never flips back — reveals are one-way.
 *
 * Observation does not begin until the page is revealed. During the ball intro
 * the whole first screen is behind a curtain, and without this wait everything
 * on it would count up and fade in unseen, then be sitting finished when the
 * curtain lifted.
 */
export function useInViewOnce<T extends HTMLElement>(enabled = true) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(!enabled)

  useEffect(() => {
    if (!enabled) {
      setInView(true)
      return
    }
    const el = ref.current
    if (!el) return

    let stopObserving: (() => void) | null = null
    const unsubscribe = onReveal(() => {
      stopObserving = observeOnce(el, () => setInView(true))
    })

    return () => {
      unsubscribe()
      stopObserving?.()
    }
  }, [enabled])

  return { ref, inView }
}
