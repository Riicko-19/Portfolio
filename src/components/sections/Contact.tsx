import { contactTiles } from '@/data/profile'
import { Keycap } from '@/components/ui/Keycap'
import { Reveal } from '@/components/ui/Reveal'
import { RiveKeycaps } from '@/components/visuals/RiveKeycaps'
import styles from './Contact.module.css'

/** Closing section: the transfer window, the contact keys, and the résumé caps. */
export function Contact() {
  return (
    <section id="contact" className={styles.section}>
      <Reveal className={styles.card}>
        <div className={styles.status}>
          <span className={styles.pulse} aria-hidden="true" />
          TRANSFER WINDOW OPEN
        </div>

        <h2 className={styles.title}>
          CONTRACT TO <span className={styles.accent}>MAY 2027</span>. TALK BEFORE THEN.
        </h2>

        <p className={styles.lede}>
          Internships, research collaborations, agentic-systems work, or a conversation about
          football. Press a key.
        </p>

        <div className={styles.tiles}>
          {contactTiles.map((tile) => (
            <Keycap
              key={tile.label}
              href={tile.href}
              external={tile.external}
              tone={tile.primary ? 'accent' : 'dark'}
              size="tile"
            >
              <span className={`${styles.tileLabel} ${tile.primary ? styles.tileLabelOnAccent : ''}`}>
                {tile.label}
              </span>
              <span className={styles.tileValue}>{tile.value}</span>
            </Keycap>
          ))}
        </div>

        <div className={styles.keycapsRow}>
          <RiveKeycaps />
          <div className={styles.keycapsCopy}>
            <span className={styles.keycapsLabel}>PRESS TO DOWNLOAD</span>
            <span className={styles.keycapsText}>
              Hit the keys for the résumé, or use the tiles above to reach me directly.
            </span>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
