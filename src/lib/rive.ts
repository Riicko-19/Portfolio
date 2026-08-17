export interface RiveMountOptions {
  src: string
  canvas: HTMLCanvasElement
}

/**
 * Boots a .riv file on a canvas and plays its first state machine (falling back
 * to its first linear animation). Resolves to a disposer.
 *
 * The Rive runtime is imported dynamically: it is a few hundred kilobytes of
 * WASM-adjacent JavaScript that nothing on the first screen needs, so it is
 * fetched in its own chunk only once an animation is actually about to run.
 *
 * Rive files author their own state machine names; rather than hard-coding one
 * we play whatever the artboard ships with, so swapping the asset needs no code
 * change.
 */
export async function mountRive({ src, canvas }: RiveMountOptions): Promise<() => void> {
  const { Alignment, Fit, Layout, Rive } = await import('@rive-app/canvas')

  const instance = new Rive({
    src,
    canvas,
    autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
    onLoad: () => {
      const machines = instance.stateMachineNames ?? []
      if (machines.length) instance.play(machines[0])
      else {
        const animations = instance.animationNames ?? []
        if (animations.length) instance.play(animations[0])
      }
      instance.resizeDrawingSurfaceToCanvas()
    },
  })

  const onResize = () => {
    try {
      instance.resizeDrawingSurfaceToCanvas()
    } catch {
      /* canvas detached mid-resize */
    }
  }
  window.addEventListener('resize', onResize)

  return () => {
    window.removeEventListener('resize', onResize)
    try {
      instance.cleanup()
    } catch {
      /* already torn down */
    }
  }
}

/**
 * The character artboard only reacts to pointer events landing on its own
 * canvas, which is a small square. Remapping the page onto that square makes
 * him track the cursor anywhere on the page.
 *
 * The mapping is centred on the character, not on the page. Measuring the
 * cursor from the centre of the viewport would mean he only looks straight
 * ahead when the cursor sits at the middle of the page — so standing anywhere
 * else, he would stare off to one side with the cursor right on his nose.
 * Offsetting from his own centre instead means he looks at the cursor, and a
 * cursor on top of him is met with a level gaze.
 */
export function forwardViewportPointer(canvas: HTMLCanvasElement): () => void {
  const clamp = (v: number) => Math.min(1, Math.max(-1, v))

  const forward = (type: 'mousemove' | 'mousedown' | 'mouseup') => (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    if (!rect.width) return

    const headX = rect.left + rect.width / 2
    const headY = rect.top + rect.height / 2
    // Full deflection once the cursor is half a screen away from him.
    const dx = clamp((e.clientX - headX) / (window.innerWidth / 2))
    const dy = clamp((e.clientY - headY) / (window.innerHeight / 2))

    const init: MouseEventInit = {
      clientX: headX + dx * (rect.width / 2),
      clientY: headY + dy * (rect.height / 2),
      bubbles: false,
      cancelable: true,
      view: window,
    }
    canvas.dispatchEvent(new MouseEvent(type, init))
    canvas.dispatchEvent(
      new PointerEvent(type.replace('mouse', 'pointer'), {
        ...init,
        pointerId: 1,
        pointerType: 'mouse',
        isPrimary: true,
      }),
    )
  }

  const onMove = forward('mousemove')
  const onDown = forward('mousedown')
  const onUp = forward('mouseup')

  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerdown', onDown, { passive: true })
  window.addEventListener('pointerup', onUp, { passive: true })

  return () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerdown', onDown)
    window.removeEventListener('pointerup', onUp)
  }
}

/** Defer non-critical work to the first idle slot after paint. */
export function whenIdle(fn: () => void, timeout = 1500): () => void {
  if (typeof requestIdleCallback === 'function') {
    const id = requestIdleCallback(fn, { timeout })
    return () => cancelIdleCallback(id)
  }
  const id = window.setTimeout(fn, 200)
  return () => window.clearTimeout(id)
}
