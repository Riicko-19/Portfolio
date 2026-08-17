import { clamp } from './math'

/**
 * The opening move: a football drops in from above the fold, bounces once big
 * in the centre of the screen, then flies out to the cursor and becomes it.
 *
 * This owns the choreography only — where the ball should be this frame. The
 * renderer is BallCursor's problem, and the moment this reports it is finished
 * the ball carries on as the ordinary cursor from wherever the intro left it,
 * so the handoff has no seam.
 *
 * Deliberately not a loading screen: nothing is covered and nothing is gated on
 * it, so first paint is unaffected. It is theatre over a page that has already
 * rendered.
 */

export type IntroPhase =
  | 'drop'
  | 'impact'
  | 'rise'
  | 'fall'
  | 'land'
  | 'seek'
  | 'idle'
  | 'wake'
  | 'done'

export interface BallPose {
  /** Viewport position of the ball's centre, in px. */
  x: number
  y: number
  /** Uniform scale, as a fraction of the canvas's CSS size. */
  scale: number
  /** Cartoon squash and stretch, applied on top of `scale` per axis. */
  squashX: number
  squashY: number
}

/** Beat lengths in ms. The whole sequence is roughly 1.7s to the handoff. */
const BEATS = {
  drop: 460,
  impact: 90,
  rise: 230,
  fall: 200,
  land: 110,
  /** Travel from the centre out to the cursor, or to its resting spot. */
  seek: 620,
  /** The shorter hop from the resting spot once the pointer finally moves. */
  wake: 380,
}

/** Where the bounce lands, how high it returns, and how far above it starts. */
const GROUND = 0.46
const APEX = 0.17
const START_ABOVE = 0.28

export interface IntroOptions {
  /** Ball size while it is big in the centre. */
  introScale: number
  /** Ball size once it is acting as the cursor. */
  liveScale: number
  /** Ball size while it waits in the hero for a pointer that has not moved. */
  restScale: number
}

export interface PointerSnapshot {
  x: number
  y: number
  active: boolean
}

/**
 * Resolves the spot the ball waits at when the page loads and the pointer has
 * not moved — the browser does not reveal cursor position until it does, so
 * there is nothing to fly to yet.
 *
 * The anchor is a marker in the hero markup rather than a hard-coded
 * percentage, so moving it is a layout decision, not a code change.
 */
function resolveRestPoint(): { x: number; y: number } {
  const anchor = document.querySelector('[data-ball-rest]')
  if (anchor) {
    const rect = anchor.getBoundingClientRect()
    if (rect.top || rect.left) {
      return {
        x: clamp(rect.left + rect.width / 2, 60, window.innerWidth - 60),
        y: clamp(rect.top + rect.height / 2, 60, window.innerHeight - 60),
      }
    }
  }
  return { x: window.innerWidth * 0.36, y: window.innerHeight * 0.72 }
}

const easeIn = (t: number) => t * t
const easeOut = (t: number) => 1 - (1 - t) * (1 - t)
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export function createBallIntro(options: IntroOptions) {
  let phase: IntroPhase = 'drop'
  let elapsed = 0
  /** Pose captured when a travel beat begins, so it can interpolate from it. */
  let origin = { x: 0, y: 0, scale: options.introScale }
  let rest = { x: 0, y: 0 }
  let bob = 0

  const advance = (next: IntroPhase, pose: BallPose) => {
    phase = next
    elapsed = 0
    origin = { x: pose.x, y: pose.y, scale: pose.scale }
  }

  return {
    get phase() {
      return phase
    },

    /** Cut the theatre short and hand straight over to the cursor. */
    finish() {
      phase = 'done'
    },

    /**
     * Returns where the ball should be this frame, or null once the intro is
     * over and the caller should resume normal cursor behaviour.
     */
    update(delta: number, pointer: PointerSnapshot): BallPose | null {
      if (phase === 'done') return null

      elapsed += delta
      const vw = window.innerWidth
      const vh = window.innerHeight
      const groundY = vh * GROUND

      const pose: BallPose = {
        x: vw / 2,
        y: groundY,
        scale: options.introScale,
        squashX: 1,
        squashY: 1,
      }

      switch (phase) {
        case 'drop': {
          const t = clamp(elapsed / BEATS.drop)
          // Accelerating, so it reads as falling rather than sliding down.
          pose.y = -vh * START_ABOVE + (groundY + vh * START_ABOVE) * easeIn(t)
          // Stretched along the direction of travel on the way down.
          pose.squashY = 1 + 0.12 * t
          pose.squashX = 1 - 0.08 * t
          if (t >= 1) advance('impact', pose)
          break
        }

        case 'impact': {
          const t = clamp(elapsed / BEATS.impact)
          // One symmetrical squash on contact and back out again.
          const s = Math.sin(t * Math.PI)
          pose.squashY = 1 - 0.26 * s
          pose.squashX = 1 + 0.22 * s
          if (t >= 1) advance('rise', pose)
          break
        }

        case 'rise': {
          const t = clamp(elapsed / BEATS.rise)
          pose.y = groundY - vh * APEX * easeOut(t)
          pose.squashY = 1 + 0.08 * (1 - t)
          pose.squashX = 1 - 0.05 * (1 - t)
          if (t >= 1) advance('fall', pose)
          break
        }

        case 'fall': {
          const t = clamp(elapsed / BEATS.fall)
          pose.y = groundY - vh * APEX * (1 - easeIn(t))
          if (t >= 1) advance('land', pose)
          break
        }

        case 'land': {
          const t = clamp(elapsed / BEATS.land)
          // A smaller second squash, so it settles instead of stopping dead.
          const s = Math.sin(t * Math.PI)
          pose.squashY = 1 - 0.12 * s
          pose.squashX = 1 + 0.1 * s
          if (t >= 1) {
            rest = resolveRestPoint()
            advance('seek', pose)
          }
          break
        }

        case 'seek': {
          const t = clamp(elapsed / BEATS.seek)
          const e = easeInOut(t)
          // The pointer is re-read every frame: while the cursor is moving the
          // ball keeps correcting toward it rather than flying to a stale point.
          const toCursor = pointer.active
          const targetX = toCursor ? pointer.x : rest.x
          const targetY = toCursor ? pointer.y : rest.y
          const targetScale = toCursor ? options.liveScale : options.restScale

          pose.x = origin.x + (targetX - origin.x) * e
          pose.y = origin.y + (targetY - origin.y) * e
          pose.scale = origin.scale + (targetScale - origin.scale) * e

          if (t >= 1) {
            if (toCursor) return null
            advance('idle', pose)
          }
          break
        }

        case 'idle': {
          // Parked in the hero, breathing, waiting to be picked up.
          bob += delta
          pose.x = rest.x
          pose.y = rest.y + Math.sin(bob / 380) * 5
          pose.scale = options.restScale
          if (pointer.active) advance('wake', pose)
          break
        }

        case 'wake': {
          // The hop out to a pointer that has only just moved for the first time.
          const t = clamp(elapsed / BEATS.wake)
          const e = easeInOut(t)
          pose.x = origin.x + (pointer.x - origin.x) * e
          pose.y = origin.y + (pointer.y - origin.y) * e
          pose.scale = origin.scale + (options.liveScale - origin.scale) * e
          if (t >= 1) return null
          break
        }
      }

      return pose
    },
  }
}
