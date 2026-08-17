import type { MouseEvent } from 'react'
import { navLinks, profile } from '@/data/profile'
import { scrollToTarget } from '@/lib/smoothScroll'
import styles from './Header.module.css'

export function Header() {
  const onNavClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    scrollToTarget(href)
  }

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <a
          className={styles.logo}
          href="#"
          onClick={(e) => onNavClick(e, '#')}
          aria-label="Back to top"
        >
          {profile.shortName.split('.')[0]}
          <span className={styles.dot}>.</span>G
        </a>
        <nav className={styles.nav} aria-label="Sections">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} onClick={(e) => onNavClick(e, link.href)}>
              {link.index} {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}
