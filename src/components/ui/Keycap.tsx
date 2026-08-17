import type { MouseEvent, ReactNode } from 'react'
import { scrollToTarget } from '@/lib/smoothScroll'
import styles from './Keycap.module.css'

interface Props {
  children: ReactNode
  href: string
  tone?: 'accent' | 'dark'
  size?: 'default' | 'small' | 'tile'
  external?: boolean
  className?: string
  'aria-label'?: string
}

/**
 * A physical-feeling key. Renders as an anchor because every use on the page
 * navigates somewhere — in-page anchors are routed through smooth scroll.
 */
export function Keycap({
  children,
  href,
  tone = 'dark',
  size = 'default',
  external,
  className,
  'aria-label': ariaLabel,
}: Props) {
  const isAnchor = href.startsWith('#')

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!isAnchor) return
    e.preventDefault()
    scrollToTarget(href)
  }

  return (
    <a
      href={href}
      onClick={isAnchor ? onClick : undefined}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      aria-label={ariaLabel}
      className={[
        styles.key,
        styles[tone],
        size !== 'default' ? styles[size] : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </a>
  )
}
