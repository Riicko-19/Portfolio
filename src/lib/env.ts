/**
 * Device capability detection.
 *
 * The page has three optional layers — the WebGL cursor, the Rive character and
 * smooth scroll. Each is gated here rather than at the call site, so "what runs
 * on a low-end phone" is one file to read, not a hunt through components.
 */

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number
}

const mq = (query: string) => typeof window !== 'undefined' && window.matchMedia(query).matches

/** Pointer that can hover precisely — mouse or trackpad, not a finger. */
export const hasFinePointer = () => mq('(pointer: fine)') && mq('(hover: hover)')

export const prefersReducedMotion = () => mq('(prefers-reduced-motion: reduce)')

export const isTouchDevice = () =>
  typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0)

/**
 * Whether this device should be asked to run a WebGL scene alongside two canvas
 * animations. Low core counts and low memory are the cheap, widely supported
 * signals; both hints are absent on Safari, where we fall back to "capable"
 * because Apple hardware generally is.
 */
export function isHighPerformanceDevice(): boolean {
  if (typeof navigator === 'undefined') return false
  const nav = navigator as NavigatorWithHints
  const cores = nav.hardwareConcurrency ?? 8
  const memory = nav.deviceMemory ?? 8
  return cores >= 4 && memory >= 4
}

/** Cap the drawing buffer so a 3x-DPR phone does not render 9x the pixels. */
export function renderScale(max = 2): number {
  if (typeof window === 'undefined') return 1
  return Math.min(window.devicePixelRatio || 1, max)
}

/** The WebGL ball cursor: desktop-class input, motion allowed, capable hardware. */
export const shouldRunCustomCursor = () =>
  hasFinePointer() && !isTouchDevice() && !prefersReducedMotion() && isHighPerformanceDevice()
