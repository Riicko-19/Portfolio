/**
 * Lenis smooth scrolling, wheel only.
 *
 * Touch scrolling is deliberately left native: hijacking it costs the browser's
 * compositor-thread momentum and is the single most common source of "janky on
 * mobile". Wheel input has no such native feel to preserve, so it gets eased.
 */

import Lenis from 'lenis'
import { onTick } from './ticker'
import { prefersReducedMotion } from './env'

let instance: Lenis | null = null

export function getLenis(): Lenis | null {
  return instance
}

export function initSmoothScroll(): () => void {
  if (prefersReducedMotion()) return () => {}

  const lenis = new Lenis({
    duration: 1.15,
    smoothWheel: true,
    wheelMultiplier: 0.95,
    syncTouch: false,
    touchMultiplier: 1.6,
  })
  instance = lenis

  const stopTick = onTick((time) => lenis.raf(time))

  return () => {
    stopTick()
    lenis.destroy()
    instance = null
  }
}

/** Scroll to a selector (or the top for '#'), through Lenis when it is running. */
export function scrollToTarget(hash: string, offset = -70): void {
  if (hash === '#' || hash === '') {
    if (instance) instance.scrollTo(0)
    else window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }

  // Every caller passes a hash from the site's own data, but this is the one
  // place a string reaches a DOM query — and querySelector throws on a
  // malformed selector. Guarding it means a bad or hostile fragment can only
  // ever be a no-op, never an exception that takes the handler down.
  let el: Element | null = null
  try {
    el = document.querySelector(hash)
  } catch {
    return
  }
  if (!el) return
  if (instance) instance.scrollTo(el as HTMLElement, { offset })
  else el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/** Freeze the page behind a modal. */
export function lockScroll(): void {
  if (instance) instance.stop()
  document.documentElement.style.overflow = 'hidden'
}

export function unlockScroll(): void {
  if (instance) instance.start()
  document.documentElement.style.overflow = ''
}
