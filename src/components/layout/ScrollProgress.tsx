import { useEffect, useRef } from 'react'
import { onTick } from '@/lib/ticker'
import { clamp } from '@/lib/math'
import styles from './ScrollProgress.module.css'

/** Footprint of the runner in px — kept small so it stays out of the header. */
const RUNNER_PX = 20
/** How long the run cycle keeps playing after scrolling stops. */
const COAST_MS = 140

/**
 * Scroll progress, as a footballer dribbling across the top of the page.
 *
 * The accent hairline is the ground he has already covered and he runs at its
 * leading edge, so the bar still reads as a plain progress meter at a glance.
 * His legs only cycle while the page is actually moving — a figure sprinting on
 * the spot while you read would be a distraction rather than a detail.
 *
 * Everything is read on the shared frame loop rather than the scroll event, so
 * it stays in step with Lenis and never runs more often than the screen paints.
 */
export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null)
  const runnerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = barRef.current
    const runner = runnerRef.current
    if (!bar || !runner) return

    let last = -1
    let movingUntil = 0
    let isRunning = false

    return onTick((time) => {
      const doc = document.documentElement
      const max = Math.max(1, doc.scrollHeight - window.innerHeight)
      const progress = clamp((window.scrollY || doc.scrollTop || 0) / max)

      if (Math.abs(progress - last) > 0.0005) {
        last = progress
        // scaleX and translate are compositor-only; animating width or left
        // would force a layout on every frame of every scroll.
        bar.style.transform = `scaleX(${progress.toFixed(4)})`
        runner.style.transform = `translate3d(${((window.innerWidth - RUNNER_PX) * progress).toFixed(1)}px, 0, 0)`
        movingUntil = time + COAST_MS
      }

      const shouldRun = time < movingUntil
      if (shouldRun !== isRunning) {
        isRunning = shouldRun
        runner.classList.toggle(styles.running, shouldRun)
      }
    })
  }, [])

  return (
    <div className={styles.track} aria-hidden="true">
      <div ref={barRef} className={styles.bar} />
      <div ref={runnerRef} className={styles.runner}>
        <svg viewBox="0 0 26 24" className={styles.figure}>
          {/* Head and torso stay put; only the limbs swap between frames. */}
          <circle cx="14.5" cy="4" r="2.6" />
          <path d="M13.6 6.8 L10.6 13.4" />
          <g className={styles.strideA}>
            <path d="M12.6 8.6 L16.8 10.4" />
            <path d="M12.9 9.2 L8.8 7.6" />
            <path d="M10.6 13.4 L14.2 16.6 L13.4 20.6" />
            <path d="M10.6 13.4 L6.8 16.2 L7.6 20.2" />
          </g>
          <g className={styles.strideB}>
            <path d="M12.6 8.6 L16.4 7.2" />
            <path d="M12.9 9.2 L9.2 11.4" />
            <path d="M10.6 13.4 L13.2 17.4 L10.2 20.4" />
            <path d="M10.6 13.4 L8.4 17.6 L11.6 19.4" />
          </g>
        </svg>
        {/* The ball he is dribbling, just ahead of his feet. */}
        <span className={styles.ball} />
      </div>
    </div>
  )
}
