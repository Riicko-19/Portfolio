import { useEffect, useState } from 'react'
import { isRevealed, onReveal, revealPage } from '@/lib/introGate'
import { lockScroll, unlockScroll } from '@/lib/smoothScroll'
import styles from './IntroCurtain.module.css'

/** Length of the fade, and the ceiling on how long content can be held back. */
const FADE_MS = 620
const SAFETY_MS = 3000

/**
 * The flat panel that hides the page while the ball intro plays.
 *
 * A plain opaque overlay rather than a fade applied to the page itself: an
 * element with opacity below 1 becomes the containing block for its fixed
 * descendants, which would knock the character, the backdrop and the progress
 * bar out of viewport positioning for the duration of the fade.
 *
 * The safety timer is the important part — a stalled intro must never leave
 * someone staring at an empty screen.
 */
export function IntroCurtain() {
  const [open, setOpen] = useState(isRevealed)
  const [removed, setRemoved] = useState(isRevealed)

  useEffect(() => {
    if (isRevealed()) return

    // Nothing is readable yet, so nothing should scroll.
    lockScroll()
    const safety = window.setTimeout(revealPage, SAFETY_MS)
    const unsubscribe = onReveal(() => setOpen(true))

    return () => {
      window.clearTimeout(safety)
      unsubscribe()
      unlockScroll()
    }
  }, [])

  useEffect(() => {
    if (!open || removed) return
    unlockScroll()
    const timer = window.setTimeout(() => setRemoved(true), FADE_MS)
    return () => window.clearTimeout(timer)
  }, [open, removed])

  if (removed) return null

  return <div className={`${styles.curtain} ${open ? styles.lifting : ''}`} aria-hidden="true" />
}
