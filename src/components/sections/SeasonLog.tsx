import { fixtures } from '@/data/timeline'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import styles from './SeasonLog.module.css'

/** Education, internship and competitions as a fixture list. */
export function SeasonLog() {
  return (
    <section id="fixtures" className={styles.section}>
      <SectionHeading index="03" title="SEASON LOG" meta="EDUCATION · EXPERIENCE · COMPETITION" />

      <Reveal as="p" className={styles.lede}>
        Every fixture played so far, and the one still running.
      </Reveal>

      {fixtures.map((fixture) => (
        <Reveal key={fixture.title} className={styles.row}>
          <span className={styles.years}>
            {fixture.years.split('\n').map((line, i) => (
              <span key={line} className={styles.yearLine}>
                {i > 0 && <br />}
                {line}
              </span>
            ))}
          </span>

          <div className={styles.body}>
            <h3 className={styles.title}>{fixture.title}</h3>
            <p className={styles.detail}>{fixture.detail}</p>
          </div>

          <span className={styles[`result_${fixture.result.kind}`]}>
            {fixture.result.kind === 'live' && <span className={styles.pulse} aria-hidden="true" />}
            {fixture.result.label}
          </span>
        </Reveal>
      ))}

      <div className={styles.close} />
    </section>
  )
}
