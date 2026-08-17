import { useEffect, useRef } from 'react'
import { forwardViewportPointer, mountRive, whenIdle } from '@/lib/rive'
import { isTouchDevice } from '@/lib/env'
import { stage } from '@/lib/sceneStage'
import styles from './RiveCharacter.module.css'

const CHARACTER_SRC = `${import.meta.env.BASE_URL}rive/character-follow.riv`

interface Props {
  /** Compact layout parks him in a corner instead of driving him with scroll. */
  compact: boolean
}

/**
 * The line-art character who follows the cursor across the page and walks to
 * the centre spot as the squad resolves.
 *
 * He is decorative: hidden from assistive tech, and never blocks a click.
 */
export function RiveCharacter({ compact }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Publish the wrapper so the scene director can drive it every frame.
  useEffect(() => {
    stage.character = wrapRef.current
    return () => {
      stage.character = null
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let dispose: (() => void) | null = null
    let detachPointer: (() => void) | null = null
    let cancelled = false

    // Boot after first paint: the hero headline should never wait on the Rive
    // runtime to download and parse.
    const cancelIdle = whenIdle(() => {
      void mountRive({ src: CHARACTER_SRC, canvas }).then((teardown) => {
        // Unmounted while the runtime was still loading.
        if (cancelled) teardown()
        else dispose = teardown
      })
      // Touch devices have no hovering cursor to follow; he idles instead.
      if (!isTouchDevice()) detachPointer = forwardViewportPointer(canvas)
    })

    return () => {
      cancelled = true
      cancelIdle()
      detachPointer?.()
      dispose?.()
    }
  }, [])

  return (
    <div
      ref={wrapRef}
      className={`${styles.wrap} ${compact ? styles.compact : ''}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className={styles.canvas} width={900} height={900} />
    </div>
  )
}
