import { shouldRunCustomCursor } from './env'

/**
 * Holds the page back while the ball intro plays, and releases it as the ball
 * flies out to the cursor.
 *
 * Without this the hero letters, the counters and the scroll reveals would all
 * run their entrances behind the curtain and be sitting finished by the time it
 * lifted. Everything that animates on arrival waits on this gate instead.
 *
 * Only the devices that actually play the intro start closed. Everywhere else —
 * touch, reduced motion, low-end hardware — the gate is open from the first
 * call, so no content is ever held back for an intro that will not happen.
 */

const REVEALED_CLASS = 'page-revealed'

let revealed: boolean | null = null
const subscribers = new Set<() => void>()

function ensureInitialised(): void {
  if (revealed !== null) return
  revealed = !shouldRunCustomCursor()
  if (revealed) document.documentElement.classList.add(REVEALED_CLASS)
}

export function isRevealed(): boolean {
  ensureInitialised()
  return revealed as boolean
}

/** Open the gate. Idempotent — every trigger route calls it freely. */
export function revealPage(): void {
  ensureInitialised()
  if (revealed) return
  revealed = true
  document.documentElement.classList.add(REVEALED_CLASS)
  for (const fn of Array.from(subscribers)) fn()
  subscribers.clear()
}

/**
 * Run `cb` once the page is revealed, or immediately if it already is.
 * Returns an unsubscribe function.
 */
export function onReveal(cb: () => void): () => void {
  if (isRevealed()) {
    cb()
    return () => {}
  }
  subscribers.add(cb)
  return () => {
    subscribers.delete(cb)
  }
}
