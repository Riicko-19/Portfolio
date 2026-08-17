import { forwardRef } from 'react'
import type { Project } from '@/types/content'
import styles from './ProjectCard.module.css'

interface Props {
  project: Project
  onOpen: (project: Project, origin: HTMLElement) => void
  /** Ring cards are positioned by the scene director; grid cards flow normally. */
  variant?: 'ring' | 'grid'
}

/** One starter on the squad sheet. Opens the full panel when pressed. */
export const ProjectCard = forwardRef<HTMLButtonElement, Props>(function ProjectCard(
  { project, onOpen, variant = 'ring' },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      className={`${styles.card} ${styles[variant]} ${project.featured ? styles.featured : ''}`}
      onClick={(e) => onOpen(project, e.currentTarget)}
      aria-haspopup="dialog"
    >
      <span className={styles.inner}>
        <span className={styles.badge}>{project.badge}</span>
        <span className={styles.name}>{project.name}</span>
        <span className={styles.role}>{project.role}</span>
      </span>
    </button>
  )
})
