import { benchLinks, tickerItems } from '@/data/profile'
import { Reveal } from '@/components/ui/Reveal'
import styles from './Ticker.module.css'

/**
 * The marquee of headline achievements.
 *
 * The list is rendered twice and the track slides exactly -50%, so the loop is
 * seamless without measuring anything.
 */
export function Ticker() {
  const line = [...tickerItems, ...tickerItems]

  return (
    <>
      <div className={styles.band}>
        <div className={styles.track} aria-hidden="true">
          {line.map((item, i) => (
            <span key={`${item.text}-${i}`} className={styles.cell}>
              <span className={item.tone === 'bright' ? styles.bright : styles.ghost}>
                {item.text}
              </span>
              <span className={styles.pip}>●</span>
            </span>
          ))}
        </div>
        {/* The marquee is decorative; this keeps the content readable to screen readers. */}
        <p className={styles.srOnly}>
          {tickerItems.map((item) => item.text).join('. ')}
        </p>
      </div>

      <Reveal className={styles.bench}>
        <span className={styles.benchLabel}>On the bench</span>
        {benchLinks.map((link) => (
          <a
            key={link.href}
            className={styles.benchLink}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {link.label} ↗
          </a>
        ))}
      </Reveal>
    </>
  )
}
