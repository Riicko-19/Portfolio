import { useEffect } from 'react'
import { stage } from '@/lib/sceneStage'
import { pointer } from '@/lib/pointer'
import { onTick } from '@/lib/ticker'
import { clamp, damp, range, smoothstep } from '@/lib/math'

/** Mirrors --page-max in tokens.css: the width the content stops growing at. */
const CONTENT_MAX = 1440

/** Where each beat of the pinned scene lands, as a fraction of its scroll range. */
const BEATS = {
  heroFadeStart: 0.02,
  heroFadeLength: 0.2,
  /** How far in the character has finished walking to the centre spot. */
  characterArrival: 0.3,
  squadFadeStart: 0.24,
  squadFadeLength: 0.14,
  /** First card resolves here, each subsequent one this much later. */
  cardStart: 0.3,
  cardStagger: 0.042,
  cardLength: 0.11,
}

/**
 * Drives the pinned scene every frame: the hero copy dissolving, the character
 * walking from the side to the centre spot, and the five cards resolving
 * outward around him.
 *
 * All layout reads happen at the top of the frame and all writes at the bottom,
 * so the browser never has to flush a forced reflow mid-loop.
 */
export function useSceneDirector(active: boolean, reduced: boolean): void {
  useEffect(() => {
    if (!active) return

    stage.frames = 0
    // Eased character transform, carried between frames.
    const current = { x: 0, y: 0, scale: 1, seeded: false }
    let heroFitViewport = 0
    let heroFit = 1

    const stopTick = onTick((_time, delta) => {
      const scene = stage.scene
      const character = stage.character
      if (!scene || !character) return
      stage.frames++

      // ---- reads ----
      const vh = window.innerHeight
      const vw = window.innerWidth
      const sceneRect = scene.getBoundingClientRect()
      const charSize = character.offsetWidth || 1
      const stageEl = stage.stage
      const stageRect = stageEl ? stageEl.getBoundingClientRect() : null

      const onScreen = sceneRect.bottom > -200 && sceneRect.top < vh + 200

      const progress = clamp(-sceneRect.top / Math.max(1, sceneRect.height - vh))
      stage.progress = progress

      // Parallax drift, so he never feels welded to the page.
      const driftX = pointer.sx * 14
      const driftY = pointer.sy * 10

      // Resting pose: off to the right of the hero copy, vertically centred.
      //
      // Anchored to the content column rather than the viewport. A plain
      // fraction of the width reads correctly up to about 1440px and then keeps
      // walking outward: on a 4K display it would strand the character hundreds
      // of pixels beyond the text, alone in the margin. The column stops
      // growing, so the character stops with it.
      const contentWidth = Math.min(vw, CONTENT_MAX)
      const contentRight = (vw + contentWidth) / 2
      let targetX = contentRight - contentWidth * 0.22 - charSize / 2 + driftX
      let targetY = vh * 0.5 - charSize / 2 + driftY
      let targetScale = 1

      if (stageRect) {
        // Past the bottom of the scene he stays on the spot rather than snapping back.
        const settled = sceneRect.bottom <= vh + 1
        const weight = settled ? 1 : smoothstep(progress / BEATS.characterArrival)
        const anchorX = stageRect.left + stageRect.width / 2 - charSize / 2 + driftX
        const anchorY = stageRect.top + stageRect.height / 2 - charSize / 2 + driftY
        const anchorScale = clamp(
          (Math.min(stageRect.width, stageRect.height) * 0.62) / charSize,
          0.5,
          1.4,
        )
        targetX += (anchorX - targetX) * weight
        targetY += (anchorY - targetY) * weight
        targetScale += (anchorScale - targetScale) * weight
      }

      const hero = stage.hero
      // The pinned stage is exactly one screen tall, so scale the hero down to
      // fit rather than letting a short viewport clip the headline or stats.
      let heroOpacity = 1
      let heroShift = 0
      if (hero) {
        if (heroFitViewport !== vh) {
          heroFitViewport = vh
          hero.style.transform = 'none'
          heroFit = Math.min(1, (vh - 8) / Math.max(1, hero.scrollHeight))
        }
        heroOpacity = 1 - range(progress, BEATS.heroFadeStart, BEATS.heroFadeStart + BEATS.heroFadeLength)
        heroShift = -progress * 70
      }

      const squadOpacity = range(progress, BEATS.squadFadeStart, BEATS.squadFadeStart + BEATS.squadFadeLength)
      const ringRadius = stageRect ? Math.min(stageRect.width, stageRect.height) * 0.4 : 0

      // ---- writes ----
      if (hero) {
        hero.style.opacity = heroOpacity.toFixed(3)
        hero.style.transform = `translate3d(0, ${heroShift.toFixed(1)}px, 0) scale(${heroFit.toFixed(4)})`
        hero.style.pointerEvents = heroOpacity < 0.25 ? 'none' : 'auto'
        hero.setAttribute('aria-hidden', heroOpacity < 0.1 ? 'true' : 'false')
      }

      const squad = stage.squad
      if (squad) {
        squad.style.opacity = squadOpacity.toFixed(3)
        squad.style.pointerEvents = squadOpacity > 0.75 ? 'auto' : 'none'
        squad.setAttribute('aria-hidden', squadOpacity < 0.1 ? 'true' : 'false')
      }

      if (!current.seeded) {
        current.x = targetX
        current.y = targetY
        current.scale = targetScale
        current.seeded = true
      }
      current.x = damp(current.x, targetX, 0.14, delta)
      current.y = damp(current.y, targetY, 0.14, delta)
      current.scale = damp(current.scale, targetScale, 0.12, delta)
      character.style.transform = `translate3d(${current.x.toFixed(1)}px, ${current.y.toFixed(1)}px, 0) scale(${current.scale.toFixed(3)})`

      // Cards only need repositioning while the stage is anywhere near screen.
      if (stageRect && onScreen) {
        const p = reduced ? 1 : progress
        for (let i = 0; i < stage.nodes.length; i++) {
          const node = stage.nodes[i]
          const eased = smoothstep(
            range(p, BEATS.cardStart + i * BEATS.cardStagger, BEATS.cardStart + i * BEATS.cardStagger + BEATS.cardLength),
          )
          const out = 0.68 + eased * 0.32
          const x = Math.cos(node.angle) * ringRadius * out
          // Squashed vertically: a circle on screen reads as an ellipse on a pitch.
          const y = Math.sin(node.angle) * ringRadius * 0.86 * out
          node.el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(0.9 + eased * 0.1).toFixed(3)})`
          node.el.style.opacity = eased.toFixed(3)
          node.el.style.pointerEvents = eased > 0.6 ? 'auto' : 'none'
        }
      }
    })

    return stopTick
  }, [active, reduced])
}
