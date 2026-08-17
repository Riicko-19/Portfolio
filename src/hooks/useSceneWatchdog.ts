import { useEffect, useState } from 'react'
import { stage } from '@/lib/sceneStage'

/** How long the scene gets, while actually on screen, to draw its first frame. */
const GRACE_MS = 2000

/**
 * Safety net for the pinned scene.
 *
 * The squad starts invisible and is revealed by the per-frame director. If that
 * loop never runs — requestAnimationFrame unavailable, blocked by an extension,
 * a WebGL context failure taking the frame down — the project cards would stay
 * invisible and the content would simply be lost.
 *
 * This waits for the first frame and, if none arrives while the page is
 * genuinely visible, reports that the scene should fall back to a static
 * layout. The visibility check matters: a background tab throttles rAF by
 * design, and that is not a failure.
 */
export function useSceneWatchdog(enabled = true): boolean {
  const [rescued, setRescued] = useState(false)

  useEffect(() => {
    if (!enabled) return
    let timer: number | undefined

    const disarm = () => window.clearTimeout(timer)

    const arm = () => {
      disarm()
      if (document.visibilityState !== 'visible') return
      timer = window.setTimeout(() => {
        if (stage.frames === 0) setRescued(true)
      }, GRACE_MS)
    }

    arm()
    document.addEventListener('visibilitychange', arm)
    return () => {
      disarm()
      document.removeEventListener('visibilitychange', arm)
    }
  }, [enabled])

  return rescued
}
