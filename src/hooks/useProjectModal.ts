import { useCallback, useEffect, useRef, useState } from 'react'
import type { Project } from '@/types/content'

/** Matches the close animation in ProjectModal.module.css. */
const EXIT_MS = 350

/**
 * Owns which project panel is open, plus the element it opened from so the
 * panel can scale out of the right card. Keeps the panel mounted for the length
 * of its exit animation rather than snapping it away.
 */
export function useProjectModal() {
  const [project, setProject] = useState<Project | null>(null)
  const [origin, setOrigin] = useState<HTMLElement | null>(null)
  const [closing, setClosing] = useState(false)
  const timer = useRef<number>()

  const open = useCallback((next: Project, from: HTMLElement) => {
    window.clearTimeout(timer.current)
    setClosing(false)
    setOrigin(from)
    setProject(next)
  }, [])

  const close = useCallback(() => {
    setClosing(true)
    timer.current = window.setTimeout(() => {
      setProject(null)
      setOrigin(null)
      setClosing(false)
    }, EXIT_MS)
  }, [])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  return { project, origin, closing, open, close }
}
