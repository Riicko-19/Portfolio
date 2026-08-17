import { Reveal } from './Reveal'
import styles from './SectionHeading.module.css'

interface Props {
  index: string
  title: string
  /** Right-aligned metadata; hidden on small screens. */
  meta?: string
  size?: 'default' | 'compact'
}

export function SectionHeading({ index, title, meta, size = 'default' }: Props) {
  return (
    <Reveal className={`${styles.head} ${size === 'compact' ? styles.compact : ''}`}>
      <span className={styles.index}>{index}</span>
      <h2 className={styles.title}>{title}</h2>
      {meta && <span className={styles.meta}>{meta}</span>}
    </Reveal>
  )
}
