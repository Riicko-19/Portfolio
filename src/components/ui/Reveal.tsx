import type { ElementType, ReactNode } from 'react'
import { useInViewOnce } from '@/hooks/useInViewOnce'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import styles from './Reveal.module.css'

interface Props {
  children: ReactNode
  as?: ElementType
  className?: string
  /** Stagger, in ms, for reveals that should arrive in sequence. */
  delay?: number
  id?: string
}

/**
 * Fades and lifts its children the first time they scroll into view.
 * Under reduced motion the content is simply present from the start.
 */
export function Reveal({ children, as: Tag = 'div', className, delay = 0, id }: Props) {
  const reduced = useReducedMotion()
  const { ref, inView } = useInViewOnce<HTMLDivElement>(!reduced)

  return (
    <Tag
      ref={ref}
      id={id}
      className={[styles.reveal, inView ? styles.shown : '', className].filter(Boolean).join(' ')}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  )
}
