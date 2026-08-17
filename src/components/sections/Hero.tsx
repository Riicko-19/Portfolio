import { heroStats, profile } from '@/data/profile'
import { CountUp } from '@/components/ui/CountUp'
import { Keycap } from '@/components/ui/Keycap'
import styles from './Hero.module.css'

/**
 * Splits a word into per-character spans so it can rise letter by letter.
 *
 * The rise is a CSS animation with a per-character delay, not a JS state flip:
 * it starts on first paint and cannot be lost to a dropped frame, a throttled
 * tab, or a hydration hiccup. Reduced motion disables it in CSS.
 */
function SplitWord({ text, outlined }: { text: string; outlined?: boolean }) {
  return (
    <span className={outlined ? styles.outlined : undefined}>
      {Array.from(text).map((char, i) => (
        <span
          // Characters repeat within a word, so index is the only stable key.
          key={`${char}-${i}`}
          className={styles.char}
          style={{ animationDelay: `${i * 35}ms` }}
        >
          {char}
        </span>
      ))}
    </span>
  )
}

/**
 * The opening screen. Rendered inside the pinned scene on desktop and as a
 * plain first screen on compact layouts — it does not know which.
 */
export function Hero() {
  const [introBefore, introAfter] = profile.intro.split(profile.introHighlight)

  return (
    <div className={styles.hero}>
      <div className={styles.eyebrow}>
        <span className={styles.dot} />
        <span className={styles.position}>{profile.position}</span>
        <span className={styles.rule} />
        <span>{profile.location}</span>
      </div>

      <h1 className={styles.title}>
        <SplitWord text={profile.firstName} />
        <br />
        <SplitWord text={profile.lastName} outlined />
      </h1>

      <div className={styles.middle}>
        <p className={styles.intro}>
          {introBefore}
          <span className={styles.highlight}>{profile.introHighlight}</span>
          {introAfter}
        </p>

        <div className={styles.stats}>
          {heroStats.map((stat) => (
            <div key={stat.label} className={styles.stat}>
              <CountUp
                value={stat.value}
                className={`${styles.statValue} ${'accent' in stat && stat.accent ? styles.statAccent : ''}`}
              />
              <span className={styles.statLabel}>{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.actions}>
        <Keycap href="#squad" tone="accent">
          Enter the pitch
        </Keycap>
        <Keycap href={profile.resume} tone="dark" external>
          Résumé ↓
        </Keycap>
        {/* Where the intro football waits if the pointer has not moved yet —
            beside the boots, as it were. Move this to move the resting spot. */}
        <span className={styles.restAnchor} data-ball-rest aria-hidden="true" />
        <span className={styles.hint}>He follows your cursor</span>
      </div>
    </div>
  )
}
