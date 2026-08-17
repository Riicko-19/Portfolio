import { useEffect, useRef } from 'react'
import type * as THREE from 'three'
import { onTick } from '@/lib/ticker'
import { pointer } from '@/lib/pointer'
import { renderScale } from '@/lib/env'
import { damp } from '@/lib/math'
import { createBallIntro, type BallPose } from '@/lib/ballIntro'
import { loadFootball } from '@/lib/footballModel'
import { revealPage } from '@/lib/introGate'
import styles from './BallCursor.module.css'

/**
 * The canvas is sized for the ball at its largest (the intro bounce) and
 * scaled down from there, so the big ball is never a blown-up 38px sprite.
 */
const BASE_PX = 220
const LIVE_PX = 38
const REST_PX = 62

const LIVE_SCALE = LIVE_PX / BASE_PX
const REST_SCALE = REST_PX / BASE_PX
const INTRO_SCALE = 0.92

/**
 * If three.js takes this long to arrive, the moment for an entrance has passed
 * and the ball just becomes the cursor.
 */
const INTRO_MAX_WAIT_MS = 2500

/** Paints the classic black-and-white panel pattern into a canvas texture. */
function makeBallTexture(three: typeof THREE): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#F4F6F8'
  ctx.fillRect(0, 0, 1024, 512)

  const panel = (cx: number, cy: number, r: number, sides: number, rotation: number) => {
    ctx.beginPath()
    for (let i = 0; i < sides; i++) {
      const a = rotation + i * ((Math.PI * 2) / sides)
      const x = cx + Math.cos(a) * r
      // Squashed vertically to compensate for the equirectangular unwrap.
      const y = cy + Math.sin(a) * r * 0.92
      if (i) ctx.lineTo(x, y)
      else ctx.moveTo(x, y)
    }
    ctx.closePath()
    ctx.fillStyle = '#0A0D14'
    ctx.fill()
  }

  for (let i = 0; i < 6; i++) panel(85 + i * 171, 128, 52, 5, 0.3 + i)
  for (let i = 0; i < 6; i++) panel(170 + i * 171, 384, 52, 5, 0.9 + i)
  for (let i = 0; i < 5; i++) panel(120 + i * 205, 256, 30, 6, 0.5 + i)
  panel(512, 22, 46, 5, 0.2)
  panel(512, 492, 46, 5, 1.1)

  const texture = new three.CanvasTexture(canvas)
  texture.anisotropy = 4
  return texture
}

/**
 * The cursor: a real football that rolls on the axis perpendicular to its
 * travel, so the direction of the roll always matches the direction of motion.
 *
 * It arrives via `ballIntro`, dropped in, bounced, then flown out to the
 * pointer, and takes over as the cursor from wherever that leaves it.
 *
 * Only mounted on capable, fine-pointer devices (see `shouldRunCustomCursor`),
 * and three.js is imported dynamically so no phone ever downloads it.
 */
export function BallCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let teardown: (() => void) | null = null
    let cancelled = false
    const requestedAt = performance.now()

    void import('three').then(async (three) => {
      if (cancelled) return

      // The real match-ball model, or null if it is missing or slow. Either way
      // the cursor appears; only its level of detail differs.
      const asset = await loadFootball(three)
      if (cancelled) {
        asset?.geometry.dispose()
        asset?.map.dispose()
        return
      }

      const texture = asset ? asset.map : makeBallTexture(three)
      const renderer = new three.WebGLRenderer({ canvas, alpha: true, antialias: true })
      renderer.setPixelRatio(renderScale(2))
      renderer.setSize(BASE_PX, BASE_PX, false)

      const scene = new three.Scene()
      const camera = new three.PerspectiveCamera(36, 1, 0.1, 20)
      camera.position.z = 4.1

      const material = new three.MeshStandardMaterial({
        map: texture,
        roughness: 0.46,
        metalness: 0.06,
      })
      const geometry = asset ? asset.geometry : new three.SphereGeometry(1.18, 42, 32)
      const ball = new three.Mesh(geometry, material)
      scene.add(ball)
      scene.add(new three.AmbientLight(0xffffff, 0.82))

      const key = new three.DirectionalLight(0xffffff, 1.5)
      key.position.set(2, 3, 4)
      scene.add(key)

      const rim = new three.DirectionalLight(new three.Color('#D7FF3E'), 0.7)
      rim.position.set(-3, -1, 1)
      scene.add(rim)

      // Trailing position, so the ball chases the pointer instead of snapping.
      const trail = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
      let scale = 1
      let hoverBoost = 0
      const axis = new three.Vector3()

      // The intro is skipped entirely if three.js turned up too late to be an
      // entrance; the ball then behaves exactly as it did before it existed.
      const late = performance.now() - requestedAt > INTRO_MAX_WAIT_MS
      let intro = late ? null : createBallIntro({ introScale: INTRO_SCALE, liveScale: LIVE_SCALE, restScale: REST_SCALE })
      // Nothing to wait for if the entrance was skipped.
      if (!intro) revealPage()

      // Position of the ball last frame, for rolling it by its own travel.
      let lastX = window.innerWidth / 2
      let lastY = -window.innerHeight * 0.28

      /** Hands the native cursor over to the ball, once the ball has reached it. */
      const captureCursor = () => document.documentElement.classList.add('has-custom-cursor')

      // Until the ball actually arrives, the user keeps their real cursor,
      // taking it away for the length of the intro would leave them with no
      // pointer at all.
      if (!intro) captureCursor()

      // Any deliberate input ends the performance: an animation that ignores
      // you is worse than no animation.
      const abortIntro = () => {
        if (!intro) return
        intro.finish()
        intro = null
        captureCursor()
        revealPage()
      }
      // Scrolling or clicking is a deliberate move past the intro. Keys are
      // not: a stray Shift, Cmd or Tab is no reason to cut the entrance short.
      window.addEventListener('wheel', abortIntro, { passive: true, once: true })
      window.addEventListener('pointerdown', abortIntro, { passive: true, once: true })

      // Delegated, so links rendered later still grow the ball on hover.
      const onOver = (e: PointerEvent) => {
        if ((e.target as Element | null)?.closest?.('a, button')) hoverBoost = 0.55
      }
      const onOut = (e: PointerEvent) => {
        if ((e.target as Element | null)?.closest?.('a, button')) hoverBoost = 0
      }
      document.addEventListener('pointerover', onOver, { passive: true })
      document.addEventListener('pointerout', onOut, { passive: true })

      const place = (x: number, y: number, scaleX: number, scaleY: number) => {
        canvas.style.transform = `translate3d(${(x - BASE_PX / 2).toFixed(1)}px, ${(y - BASE_PX / 2).toFixed(1)}px, 0) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`
      }

      const stopTick = onTick((_time, delta) => {
        let pose: BallPose | null = null

        if (intro) {
          pose = intro.update(delta, pointer)
          // The bounce is done and the ball is on its way out, so bring the page
          // up behind it, so the two movements overlap instead of queueing.
          if (intro && intro.phase === 'seek') revealPage()
          if (!pose) {
            revealPage()
            // Seed the cursor's trail where the intro left the ball, so taking
            // over is a continuation rather than a jump.
            trail.x = lastX
            trail.y = lastY
            intro = null
            captureCursor()
          }
        }

        if (pose) {
          canvas.style.opacity = '1'
          place(pose.x, pose.y, pose.scale * pose.squashX, pose.scale * pose.squashY)
          // Roll by how far the ball itself moved this frame.
          const moveX = pose.x - lastX
          const moveY = pose.y - lastY
          const travelled = Math.hypot(moveX, moveY)
          if (travelled > 0.4) {
            axis.set(moveY, 0, -moveX).normalize()
            ball.rotateOnWorldAxis(axis, Math.min(0.2, travelled * 0.02))
          }
          lastX = pose.x
          lastY = pose.y
          renderer.render(scene, camera)
          return
        }

        const dx = pointer.x - trail.x
        const dy = pointer.y - trail.y
        trail.x = damp(trail.x, pointer.x, 0.24, delta)
        trail.y = damp(trail.y, pointer.y, 0.24, delta)

        const speed = Math.hypot(dx, dy)
        const target = 1 + Math.min(0.34, speed * 0.006) + hoverBoost * 0.5
        scale = damp(scale, target, 0.2, delta)

        const live = LIVE_SCALE * scale
        place(trail.x, trail.y, live, live)
        canvas.style.opacity = pointer.active ? '1' : '0'
        lastX = trail.x
        lastY = trail.y

        if (speed > 0.3) {
          // Roll like a wheel in the plane of the screen: sideways travel spins
          // about z, vertical travel about x. Spinning sideways about y instead
          // would turn the ball on the texture's own polar axis, where the
          // panels barely move and the roll reads as a dead sideways slide.
          axis.set(dy, 0, -dx).normalize()
          ball.rotateOnWorldAxis(axis, Math.min(0.13, speed * 0.0055))
        } else {
          ball.rotation.y += 0.0035
        }
        renderer.render(scene, camera)
      })

      teardown = () => {
        stopTick()
        window.removeEventListener('wheel', abortIntro)
        window.removeEventListener('pointerdown', abortIntro)
        document.removeEventListener('pointerover', onOver)
        document.removeEventListener('pointerout', onOut)
        document.documentElement.classList.remove('has-custom-cursor')
        geometry.dispose()
        material.dispose()
        texture.dispose()
        renderer.dispose()
      }
    }).catch(() => {
      // The model already falls back to a generated ball on its own, so
      // reaching here means WebGL or three itself is unavailable. Leave the
      // native cursor in place rather than hiding it behind one that will
      // never be drawn.
      document.documentElement.classList.remove('has-custom-cursor')
      revealPage()
    })

    return () => {
      cancelled = true
      teardown?.()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className={styles.cursor}
      width={BASE_PX}
      height={BASE_PX}
      aria-hidden="true"
    />
  )
}
