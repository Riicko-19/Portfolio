import { useEffect, useState } from 'react'
import { Backdrop } from '@/components/layout/Backdrop'
import { Keycap } from '@/components/ui/Keycap'
import { profile } from '@/data/profile'
import styles from './NotFound.module.css'

const HOME = import.meta.env.BASE_URL

/**
 * The 404 screen, in the same squad-sheet language as the site: a flag has gone
 * up on a page that was never on the team sheet.
 *
 * Deliberately light — no Rive artboards, no WebGL cursor. Someone who has hit
 * a dead end wants a way back, not a second performance, and an error page is
 * the worst place to spend a megabyte.
 */
export function NotFound() {
  const [path, setPath] = useState('')

  // Read on the client: which URL failed is only known in the browser, and the
  // page itself is a static file served for any unmatched path.
  //
  // This is the one place the site renders anything attacker-controlled. React
  // escapes it as a text node so it cannot inject markup, and it is truncated
  // so a deliberately enormous URL cannot blow out the layout.
  useEffect(() => {
    const requested = window.location.pathname + window.location.search
    setPath(requested.length > 96 ? `${requested.slice(0, 96)}…` : requested)
  }, [])

  return (
    <div className={styles.page}>
      <Backdrop />

      <header className={styles.header}>
        <a className={styles.logo} href={HOME} aria-label="Back to the homepage">
          ABIJITH<span className={styles.dot}>.</span>G
        </a>
      </header>

      <main className={styles.main}>
        <div className={styles.eyebrow}>
          <span className={styles.flag} />
          <span className={styles.code}>ERROR 404</span>
          <span className={styles.rule} />
          <span>FLAG UP</span>
        </div>

        <h1 className={styles.title}>
          OFFSIDE
          <br />
          <span className={styles.outlined}>404</span>
        </h1>

        <p className={styles.lede}>
          That page isn’t on the team sheet. Either the link was mistyped, or it has been subbed
          off. Nothing to see here — let’s get you back onside.
        </p>

        {path && path !== HOME && (
          <p className={styles.requested}>
            <span className={styles.requestedLabel}>REQUESTED</span>
            <span className={styles.requestedPath}>{path}</span>
          </p>
        )}

        <div className={styles.actions}>
          <Keycap href={HOME} tone="accent">
            Back to the pitch
          </Keycap>
          <Keycap href={`${HOME}#squad`} tone="dark">
            The squad
          </Keycap>
          <Keycap href={`mailto:${profile.email}`} tone="dark">
            Report it ↗
          </Keycap>
        </div>
      </main>

      <footer className={styles.footer}>
        ABIJITH G · AI/ML ENGINEER · BENGALURU, INDIA
      </footer>
    </div>
  )
}
