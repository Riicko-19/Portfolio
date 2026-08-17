import { useEffect, useState } from 'react'
import { Backdrop } from '@/components/layout/Backdrop'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ScrollProgress } from '@/components/layout/ScrollProgress'
import { Attributes } from '@/components/sections/Attributes'
import { Contact } from '@/components/sections/Contact'
import { OffThePitch } from '@/components/sections/OffThePitch'
import { SeasonLog } from '@/components/sections/SeasonLog'
import { SquadCompact } from '@/components/sections/SquadCompact'
import { SquadScene } from '@/components/sections/SquadScene'
import { Ticker } from '@/components/sections/Ticker'
import { TrophyCabinet } from '@/components/sections/TrophyCabinet'
import { ProjectModal } from '@/components/ui/ProjectModal'
import { BallCursor } from '@/components/visuals/BallCursor'
import { IntroCurtain } from '@/components/visuals/IntroCurtain'
import { RiveCharacter } from '@/components/visuals/RiveCharacter'
import { useMediaQuery, useReducedMotion } from '@/hooks/useReducedMotion'
import { useProjectModal } from '@/hooks/useProjectModal'
import { useSceneDirector } from '@/hooks/useSceneDirector'
import { shouldRunCustomCursor } from '@/lib/env'
import { trackPointer } from '@/lib/pointer'
import { initSmoothScroll } from '@/lib/smoothScroll'
import styles from './App.module.css'

/** Below this width the pinned scene is replaced by the stacked layout. */
const COMPACT_QUERY = '(max-width: 860px)'

export default function App() {
  const reduced = useReducedMotion()
  const compact = useMediaQuery(COMPACT_QUERY)
  const modal = useProjectModal()

  // Decided once on mount: capability does not change mid-session, and flipping
  // a WebGL canvas in and out on a resize would cost more than it is worth.
  const [customCursor] = useState(shouldRunCustomCursor)

  useEffect(() => trackPointer(), [])
  useEffect(() => initSmoothScroll(), [])

  // The scene director only runs for the pinned layout.
  useSceneDirector(!compact, reduced)

  return (
    <div className={styles.page}>
      <ScrollProgress />
      <Backdrop />
      <RiveCharacter compact={compact} />
      {/* Curtain first, ball second: the ball plays on top of it. */}
      <IntroCurtain />
      {customCursor && <BallCursor />}

      <div className={styles.content}>
        <Header />

        <main>
          {compact ? (
            <SquadCompact onOpenProject={modal.open} />
          ) : (
            <SquadScene onOpenProject={modal.open} />
          )}

          <Ticker />
          <Attributes />
          <SeasonLog />
          <TrophyCabinet />
          <OffThePitch />
          <Contact />
        </main>

        <Footer />
      </div>

      <ProjectModal
        project={modal.project}
        origin={modal.origin}
        closing={modal.closing}
        onClose={modal.close}
      />
    </div>
  )
}
