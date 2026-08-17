import { ACCENT_RATING_THRESHOLD, alsoInTheLocker, attributeGroups } from '@/data/attributes'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import styles from './Attributes.module.css'

/** Skills as rated players — four departments, numbers instead of progress bars. */
export function Attributes() {
  return (
    <section id="attributes" className={styles.section}>
      <SectionHeading index="02" title="ATTRIBUTES" meta="RATED 0–99 · SELF-ASSESSED" />

      <Reveal as="p" className={styles.lede}>
        Five departments. The numbers are honest, not flattering — anything at 85 or above is
        something I have shipped with under pressure.
      </Reveal>

      {attributeGroups.map((group) => (
        <Reveal key={group.index} className={styles.row}>
          <div className={styles.label}>
            <span className={styles.index}>{group.index}</span>
            <h3 className={styles.title}>{group.title}</h3>
            <span className={styles.caption}>{group.caption}</span>
          </div>
          <div className={styles.skills}>
            {group.skills.map((skill) => (
              <span key={skill.name} className={styles.skill}>
                {skill.name}
                <span
                  className={`${styles.rating} ${
                    skill.rating >= ACCENT_RATING_THRESHOLD ? styles.ratingTop : ''
                  }`}
                >
                  {skill.rating}
                </span>
              </span>
            ))}
          </div>
        </Reveal>
      ))}

      <Reveal className={`${styles.row} ${styles.locker}`}>
        <span className={styles.index}>ALSO IN THE LOCKER</span>
        <p className={styles.lockerList}>{alsoInTheLocker.join(' · ')}</p>
      </Reveal>
    </section>
  )
}
