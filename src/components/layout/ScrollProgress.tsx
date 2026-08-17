import { useEffect, useRef } from 'react'
import { onTick } from '@/lib/ticker'
import { clamp } from '@/lib/math'
import styles from './ScrollProgress.module.css'

/**
 * The accent hairline across the top of the page.
 *
 * It reads scroll position on the shared frame loop rather than on the scroll
 * event, so it stays in step with Lenis and never fires more often than the
 * screen refreshes.
 */
export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = barRef.current
    if (!bar) return
    let last = -1

    return onTick(() => {
      const doc = document.documentElement
      const max = Math.max(1, doc.scrollHeight - window.innerHeight)
      const progress = clamp((window.scrollY || doc.scrollTop || 0) / max)
      // Skip the write when nothing moved — most frames, while reading.
      if (Math.abs(progress - last) < 0.0005) return
      last = progress
      bar.style.transform = `scaleX(${progress.toFixed(4)})`
    })
  }, [])

  return <div ref={barRef} className={styles.bar} aria-hidden="true" />
}
