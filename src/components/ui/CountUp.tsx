import { useEffect, useRef } from 'react'
import { useInViewOnce } from '@/hooks/useInViewOnce'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { onTick } from '@/lib/ticker'
import { clamp } from '@/lib/math'

const DURATION = 1100

interface Props {
  /** The final value as authored, e.g. "84" or "8.46". Decimals are preserved. */
  value: string
  className?: string
}

/**
 * Counts up to `value` when it scrolls into view.
 *
 * The markup ships with the final value already in place — correct for search
 * engines, for reduced motion, and if the animation never runs. The count then
 * writes text directly to the node rather than through state, so sixty frames
 * of counting cost zero re-renders.
 */
export function CountUp({ value, className }: Props) {
  const reduced = useReducedMotion()
  const { ref, inView } = useInViewOnce<HTMLSpanElement>(!reduced)
  const started = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el || !inView || reduced || started.current) return
    const target = parseFloat(value)
    if (Number.isNaN(target)) return
    started.current = true

    const decimals = (value.split('.')[1] ?? '').length
    const begin = performance.now()
    el.textContent = (0).toFixed(decimals)

    const stop = onTick((time) => {
      const p = clamp((time - begin) / DURATION)
      // Cubic ease-out: quick off the mark, settles gently onto the number.
      el.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(decimals)
      if (p >= 1) {
        el.textContent = value
        stop()
      }
    })

    return stop
  }, [inView, reduced, value, ref])

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  )
}
