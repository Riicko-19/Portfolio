import { useEffect, useRef } from 'react'
import { onTick } from '@/lib/ticker'
import { clamp } from '@/lib/math'
import styles from './ScrollProgress.module.css'

/** Ball diameter in px. Small enough to sit clear of the header wordmark. */
const BALL_PX = 12

/**
 * Scroll progress: a football rolling across the top of the page, leaving the
 * accent hairline behind it as ground covered.
 *
 * It rolls rather than slides. The rotation is derived from distance
 * travelled over the ball's radius, so the spin always matches the speed of
 * the scroll. That also means there is no idle animation to manage: the ball
 * only ever turns because the page moved.
 *
 * Read on the shared frame loop rather than the scroll event, so it stays in
 * step with Lenis and never runs more often than the screen paints.
 */
export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null)
  const ballRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = barRef.current
    const ball = ballRef.current
    if (!bar || !ball) return

    let last = -1

    return onTick(() => {
      const doc = document.documentElement
      const max = Math.max(1, doc.scrollHeight - window.innerHeight)
      const progress = clamp((window.scrollY || doc.scrollTop || 0) / max)
      if (Math.abs(progress - last) < 0.0005) return
      last = progress

      const travel = (window.innerWidth - BALL_PX) * progress
      // Rolling without slipping: one radius of arc per radius of travel.
      const spin = (travel / (BALL_PX / 2)) * (180 / Math.PI)

      // Both compositor-only; animating width or left would relayout instead.
      bar.style.transform = `scaleX(${progress.toFixed(4)})`
      ball.style.transform = `translate3d(${travel.toFixed(1)}px, 0, 0) rotate(${spin.toFixed(1)}deg)`
    })
  }, [])

  return (
    <div className={styles.track} aria-hidden="true">
      <div ref={barRef} className={styles.bar} />
      <div ref={ballRef} className={styles.ball}>
        <svg viewBox="0 0 24 24" className={styles.ballArt}>
          <circle cx="12" cy="12" r="11" className={styles.leather} />
          <polygon
            points="12,7 16.76,10.45 14.94,16.05 9.06,16.05 7.24,10.45"
            className={styles.panel}
          />
          {/* Seams running from the centre panel out to the rim. */}
          <path
            d="M12,7 L12,1 M16.76,10.45 L22.46,8.6 M14.94,16.05 L18.47,20.9 M9.06,16.05 L5.53,20.9 M7.24,10.45 L1.54,8.6"
            className={styles.seam}
          />
        </svg>
      </div>
    </div>
  )
}
