import { useEffect, useRef } from 'react'
import { projects } from '@/data/projects'
import type { Project } from '@/types/content'
import { registerRingNode, stage, unregisterRingNode } from '@/lib/sceneStage'
import { useSceneWatchdog } from '@/hooks/useSceneWatchdog'
import { Hero } from './Hero'
import { ProjectCard } from '@/components/ui/ProjectCard'
import styles from './SquadScene.module.css'

interface Props {
  onOpenProject: (project: Project, origin: HTMLElement) => void
}

/**
 * The pinned opening act: one screen that is held for four screens of scroll
 * while the hero copy dissolves, the character walks to the centre spot and the
 * five starters resolve outward around him.
 *
 * This component only declares the structure. Every per-frame value is written
 * by `useSceneDirector`, which reads the elements registered here.
 */
export function SquadScene({ onOpenProject }: Props) {
  const sceneRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLDivElement>(null)
  const squadRef = useRef<HTMLDivElement>(null)
  const nodeRefs = useRef(new Map<string, HTMLButtonElement>())
  const rescued = useSceneWatchdog()

  useEffect(() => {
    stage.scene = sceneRef.current
    stage.stage = stageRef.current
    stage.hero = heroRef.current
    stage.squad = squadRef.current
    return () => {
      stage.scene = null
      stage.stage = null
      stage.hero = null
      stage.squad = null
    }
  }, [])

  return (
    <section
      ref={sceneRef}
      className={`${styles.scene} ${rescued ? styles.rescued : ''}`}
      aria-label="Introduction and projects"
    >
      {/* Anchor for #squad sits a third of the way in, where the formation resolves. */}
      <span id="squad" className={styles.anchor} />

      <div className={styles.pin}>
        <div ref={heroRef} className={styles.heroLayer}>
          <Hero />
        </div>

        <div ref={squadRef} className={styles.squadLayer}>
          <div className={styles.squadHead}>
            <span className={styles.squadIndex}>01</span>
            <h2 className={styles.squadTitle}>THE SQUAD</h2>
            <span className={styles.squadMeta}>FIVE STARTERS · CLICK TO OPEN</span>
          </div>

          <div className={styles.stageWrap}>
            <div ref={stageRef} className={styles.stage}>
              <div className={styles.circleInner} aria-hidden="true" />
              <div className={styles.circleOuter} aria-hidden="true" />

              {projects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  variant="ring"
                  onOpen={onOpenProject}
                  ref={(el) => {
                    // React hands back null on unmount, so the element itself is
                    // remembered here in order to unregister the right node.
                    const previous = nodeRefs.current.get(project.id)
                    if (previous && previous !== el) unregisterRingNode(previous)
                    if (el) {
                      nodeRefs.current.set(project.id, el)
                      registerRingNode(el, project.angle)
                    } else {
                      nodeRefs.current.delete(project.id)
                    }
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
