import { trophies } from '@/data/timeline'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { TiltCard } from '@/components/ui/TiltCard'
import styles from './TrophyCabinet.module.css'

/** Placements and certifications. */
export function TrophyCabinet() {
  return (
    <section id="cabinet" className={styles.section}>
      <SectionHeading index="04" title="TROPHY CABINET" />

      <div className={styles.grid}>
        {trophies.map((trophy) => {
          const key = trophy.title ?? trophy.issuer ?? ''

          if (trophy.kind === 'headline') {
            return (
              <Reveal key={key}>
                <TiltCard
                  className={`${styles.card} ${trophy.highlight ? styles.highlight : ''}`}
                >
                  <span className={styles.score}>{trophy.score}</span>
                  <span className={styles.title}>{trophy.title}</span>
                  <span className={styles.detail}>{trophy.detail}</span>
                </TiltCard>
              </Reveal>
            )
          }

          return (
            <Reveal key={key}>
              <div className={`${styles.card} ${styles.certs}`}>
                <span className={styles.issuer}>{trophy.issuer}</span>
                <div className={styles.certList}>
                  {trophy.items?.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </div>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
