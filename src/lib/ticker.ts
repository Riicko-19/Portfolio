/**
 * One requestAnimationFrame loop for the whole page.
 *
 * The character choreography, the cursor, the ring and Lenis all need per-frame
 * work. Running a rAF each would mean four independent callbacks fighting over
 * the same 16ms budget and four separate layout-read passes. Instead every
 * subscriber runs inside a single frame, in registration order, and the loop
 * stops entirely when nothing is subscribed or the tab is hidden.
 */

export type TickFn = (time: number, delta: number) => void

const subscribers = new Set<TickFn>()
let rafId: number | null = null
let last = 0

function frame(time: number) {
  rafId = requestAnimationFrame(frame)
  // Clamp the delta so a backgrounded tab returning does not produce one huge
  // step that teleports every eased value.
  const delta = Math.min(64, time - last)
  last = time
  for (const fn of subscribers) fn(time, delta)
}

function start() {
  if (rafId !== null || subscribers.size === 0) return
  last = performance.now()
  rafId = requestAnimationFrame(frame)
}

function stop() {
  if (rafId === null) return
  cancelAnimationFrame(rafId)
  rafId = null
}

/** Subscribe to the shared frame loop. Returns an unsubscribe function. */
export function onTick(fn: TickFn): () => void {
  subscribers.add(fn)
  start()
  return () => {
    subscribers.delete(fn)
    if (subscribers.size === 0) stop()
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
    else start()
  })
}
