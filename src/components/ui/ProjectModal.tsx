import { useEffect, useRef } from 'react'
import type { Project } from '@/types/content'
import { lockScroll, unlockScroll } from '@/lib/smoothScroll'
import { Keycap } from './Keycap'
import styles from './ProjectModal.module.css'

interface Props {
  project: Project | null
  /** The card that opened it — the panel scales out of this rect. */
  origin: HTMLElement | null
  /** True while the close animation plays, just before unmount. */
  closing?: boolean
  onClose: () => void
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * The full project panel. Scales open from the card that was pressed, closes on
 * Escape, on the backdrop, or on the close button, and keeps focus inside while
 * it is open.
 */
export function ProjectModal({ project, origin, closing = false, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const restoreTo = useRef<HTMLElement | null>(null)

  // Scale the panel out of the card that was clicked.
  useEffect(() => {
    const panel = panelRef.current
    if (!project || !panel || !origin) return
    const card = origin.getBoundingClientRect()
    const rect = panel.getBoundingClientRect()
    const x = ((card.left + card.width / 2 - rect.left) / rect.width) * 100
    const y = ((card.top + card.height / 2 - rect.top) / rect.height) * 100
    panel.style.transformOrigin = `${x}% ${y}%`
    panel.scrollTop = 0
  }, [project, origin])

  // Lock the page, move focus in, and hand it back on close.
  useEffect(() => {
    if (!project) return
    restoreTo.current = origin ?? (document.activeElement as HTMLElement | null)
    lockScroll()
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 60)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (e.key !== 'Tab') return
      const panel = panelRef.current
      if (!panel) return
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
      unlockScroll()
      restoreTo.current?.focus?.()
    }
  }, [project, origin, onClose])

  if (!project) return null

  return (
    <div className={`${styles.overlay} ${closing ? styles.out : ''}`} role="presentation">
      <div className={styles.scrim} onClick={onClose} />
      <div
        ref={panelRef}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
      >
        <button ref={closeRef} type="button" className={styles.close} onClick={onClose} aria-label="Close">
          ✕
        </button>

        <header className={`${styles.header} ${project.featured ? styles.headerFeatured : ''}`}>
          <span className={styles.badge}>{project.panelBadge}</span>
          <h3 id="project-modal-title" className={styles.title}>
            {project.name}
          </h3>
          <p className={styles.summary}>{project.summary}</p>
        </header>

        <div className={styles.body}>
          <ul className={styles.bullets}>
            {project.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>

          <div className={styles.stack}>
            {project.stack.map((tech) => (
              <span key={tech} className={styles.chip}>
                {tech}
              </span>
            ))}
          </div>

          {(project.award || project.repo) && (
            <div className={styles.footer}>
              {project.award && <span className={styles.award}>{project.award}</span>}
              {project.repo && (
                <Keycap
                  href={project.repo.href}
                  external
                  size="small"
                  tone={project.repo.primary ? 'accent' : 'dark'}
                  className={styles.repoKey}
                >
                  {project.repo.label}
                </Keycap>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
