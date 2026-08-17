import { useRef, type PointerEvent, type ReactNode } from 'react'
import { hasFinePointer } from '@/lib/env'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import styles from './TiltCard.module.css'

interface Props {
  children: ReactNode
  className?: string
}

const MAX_TILT = 6

/**
 * Tilts toward the pointer. Mouse-only: on touch there is no hover state to
 * enter, and a tilt that fires on tap reads as a glitch.
 */
export function TiltCard({ children, className }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const enabled = !reduced && hasFinePointer()

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el || !enabled) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    el.style.transition = 'transform .12s linear, border-color .3s ease'
    el.style.transform = `perspective(900px) rotateY(${(px * MAX_TILT).toFixed(2)}deg) rotateX(${(-py * MAX_TILT).toFixed(2)}deg)`
    el.style.borderColor = 'var(--line-strong)'
  }

  const onPointerLeave = () => {
    const el = ref.current
    if (!el || !enabled) return
    el.style.transition = 'transform .5s var(--ease-out), border-color .3s ease'
    el.style.transform = ''
    el.style.borderColor = ''
  }

  return (
    <div
      ref={ref}
      className={`${styles.tilt} ${className ?? ''}`}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {children}
    </div>
  )
}
