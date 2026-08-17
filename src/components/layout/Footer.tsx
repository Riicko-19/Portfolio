import type { MouseEvent } from 'react'
import { scrollToTarget } from '@/lib/smoothScroll'
import styles from './Footer.module.css'

export function Footer() {
  const toTop = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    scrollToTarget('#')
  }

  return (
    <footer className={styles.footer}>
      <span>ABIJITH G · AI/ML ENGINEER · BENGALURU, INDIA</span>
      <a href="#" className={styles.top} onClick={toTop}>
        TOP ↑
      </a>
    </footer>
  )
}
