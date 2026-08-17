import { projects } from '@/data/projects'
import type { Project } from '@/types/content'
import { Hero } from './Hero'
import { ProjectCard } from '@/components/ui/ProjectCard'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import styles from './SquadCompact.module.css'

interface Props {
  onOpenProject: (project: Project, origin: HTMLElement) => void
}

/**
 * Phone and small-tablet version of the opening act.
 *
 * The pinned scene depends on a wide, tall stage and on scrubbing four screens
 * of scroll — neither of which is a good trade on a handset, where it costs
 * fidelity and battery to fight the address bar. Here the same content is a
 * normal first screen followed by a plain grid of the same cards, opening the
 * same panels.
 */
export function SquadCompact({ onOpenProject }: Props) {
  return (
    <>
      <section className={styles.heroBlock} aria-label="Introduction">
        <Hero />
      </section>

      <section id="squad" className={styles.squad} aria-label="Projects">
        <SectionHeading index="01" title="THE SQUAD" meta="FIVE STARTERS · TAP TO OPEN" />
        <div className={styles.grid}>
          {projects.map((project, i) => (
            <Reveal key={project.id} delay={i * 60}>
              <ProjectCard project={project} variant="grid" onOpen={onOpenProject} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  )
}
