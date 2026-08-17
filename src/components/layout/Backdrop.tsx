import styles from './Backdrop.module.css'

/** The two fixed ambience layers: the coloured glow and the faint pitch grid. */
export function Backdrop() {
  return (
    <>
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.grid} aria-hidden="true" />
    </>
  )
}
