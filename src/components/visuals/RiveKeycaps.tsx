import { useEffect, useRef } from 'react'
import { mountRive } from '@/lib/rive'
import { observeNear } from '@/lib/inview'
import { profile } from '@/data/profile'
import styles from './RiveKeycaps.module.css'

const KEYCAPS_SRC = `${import.meta.env.BASE_URL}rive/keycaps.riv`

/**
 * The pressable keycaps beside the contact tiles.
 *
 * This artboard is ~2.8MB — by far the heaviest asset on the site — and it sits
 * at the very bottom of the page. It is therefore fetched only once the contact
 * section is close to the viewport, so it never competes with the first screen.
 */
export function RiveKeycaps() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let dispose: (() => void) | null = null
    let cancelled = false

    const cancel = observeNear(canvas, () => {
      void mountRive({ src: KEYCAPS_SRC, canvas }).then((teardown) => {
        if (cancelled) teardown()
        else dispose = teardown
      })
    })

    return () => {
      cancelled = true
      cancel()
      dispose?.()
    }
  }, [])

  return (
    <a
      className={styles.link}
      href={profile.resume}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Download résumé"
    >
      <canvas ref={canvasRef} className={styles.canvas} width={840} height={480} />
    </a>
  )
}
