/**
 * One IntersectionObserver shared by every reveal on the page.
 *
 * The site has ~50 reveal targets. One observer with 50 entries is materially
 * cheaper than 50 observers, and every reveal wants the same threshold anyway.
 */

type Callback = () => void

const callbacks = new Map<Element, Callback>()
let observer: IntersectionObserver | null = null

const OPTIONS: IntersectionObserverInit = {
  rootMargin: '0px 0px -8% 0px',
  threshold: 0.12,
}

/**
 * Every reveal starts at opacity 0, so if the observer somehow never delivers,
 * the page reads as blank. This sweep runs once the page has been visible for a
 * few seconds and shows anything already sitting inside the viewport.
 *
 * It is armed only while the document is visible: a background tab throttles
 * observers by design, and firing there would burn the reveal animations before
 * the reader ever arrives.
 */
const WATCHDOG_MS = 3000
let watchdogTimer: number | undefined

function sweepPending() {
  const vh = window.innerHeight
  for (const [el, cb] of Array.from(callbacks)) {
    const rect = el.getBoundingClientRect()
    if (rect.top < vh && rect.bottom > 0) {
      callbacks.delete(el)
      observer?.unobserve(el)
      cb()
    }
  }
}

function armWatchdog() {
  window.clearTimeout(watchdogTimer)
  if (document.visibilityState !== 'visible') return
  watchdogTimer = window.setTimeout(sweepPending, WATCHDOG_MS)
}

function getObserver(): IntersectionObserver | null {
  if (typeof IntersectionObserver === 'undefined') return null
  if (!observer) {
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const cb = callbacks.get(entry.target)
        if (cb) {
          callbacks.delete(entry.target)
          observer?.unobserve(entry.target)
          cb()
        }
      }
    }, OPTIONS)
    document.addEventListener('visibilitychange', armWatchdog)
    armWatchdog()
  }
  return observer
}

/** Fire `cb` once, the first time `el` enters the viewport. Returns a canceller. */
export function observeOnce(el: Element, cb: Callback): () => void {
  const io = getObserver()
  // No IntersectionObserver (very old browser): show the content immediately
  // rather than leaving it invisible forever.
  if (!io) {
    cb()
    return () => {}
  }
  callbacks.set(el, cb)
  io.observe(el)
  return () => {
    callbacks.delete(el)
    io.unobserve(el)
  }
}

/**
 * Fire `cb` once when `el` comes within `margin` of the viewport — used to
 * start fetching a heavy asset just before it is needed, rather than when it is
 * already on screen.
 */
export function observeNear(el: Element, cb: Callback, margin = '600px'): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    cb()
    return () => {}
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      io.disconnect()
      cb()
    },
    { rootMargin: margin },
  )
  io.observe(el)
  return () => io.disconnect()
}
