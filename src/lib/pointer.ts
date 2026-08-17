/**
 * Shared pointer state.
 *
 * Several animated layers need the cursor every frame. Putting it in React
 * state would re-render the tree 60 times a second, so it lives in one mutable
 * record that animation loops read directly.
 */

import { onTick } from './ticker'

export interface PointerState {
  /** Client coordinates, in px. */
  x: number
  y: number
  /** Normalised to -1..1 across the viewport, for parallax. */
  nx: number
  ny: number
  /** Eased copies of nx/ny — what animation should actually follow. */
  sx: number
  sy: number
  /** True once the pointer has moved at least once. */
  active: boolean
}

export const pointer: PointerState = {
  x: 0,
  y: 0,
  nx: 0,
  ny: 0,
  sx: 0,
  sy: 0,
  active: false,
}

let listeners = 0
let detach: (() => void) | null = null

function attach() {
  const onMove = (e: PointerEvent) => {
    pointer.x = e.clientX
    pointer.y = e.clientY
    pointer.nx = (e.clientX / window.innerWidth - 0.5) * 2
    pointer.ny = (e.clientY / window.innerHeight - 0.5) * 2
    pointer.active = true
  }

  window.addEventListener('pointermove', onMove, { passive: true })

  // Ease on the shared loop rather than on every raw move event, so a high-poll
  // mouse cannot produce more work than there are frames to draw.
  const stopTick = onTick(() => {
    pointer.sx += (pointer.nx - pointer.sx) * 0.06
    pointer.sy += (pointer.ny - pointer.sy) * 0.06
  })

  return () => {
    window.removeEventListener('pointermove', onMove)
    stopTick()
  }
}

/** Start tracking. Reference-counted, so multiple consumers share one listener. */
export function trackPointer(): () => void {
  if (listeners === 0) detach = attach()
  listeners += 1
  let released = false
  return () => {
    if (released) return
    released = true
    listeners -= 1
    if (listeners === 0 && detach) {
      detach()
      detach = null
    }
  }
}
