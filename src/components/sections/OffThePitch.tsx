import { offThePitch, profile } from '@/data/profile'
import { Reveal } from '@/components/ui/Reveal'
import styles from './OffThePitch.module.css'

/** Football, and the photo. */
export function OffThePitch() {
  return (
    <section className={styles.section} aria-label="Off the pitch">
      <div className={styles.split}>
        <Reveal className={styles.copy}>
          <div className={styles.head}>
            <span className={styles.index}>05</span>
            <h2 className={styles.title}>OFF THE PITCH</h2>
          </div>
          {offThePitch.paragraphs.map((paragraph, i) => (
            <p key={paragraph} className={i === 0 ? styles.lead : styles.body}>
              {paragraph}
            </p>
          ))}
        </Reveal>

        <Reveal className={styles.aside}>
          <div className={styles.photo}>
            <img
              src={profile.photo}
              alt="Abijith G"
              width={300}
              height={300}
              loading="lazy"
              decoding="async"
            />
            <span className={styles.number}>{profile.shirtNumber}</span>
          </div>

        </Reveal>
      </div>
    </section>
  )
}
