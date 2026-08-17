export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))

/** Smoothstep — the S-curve used for every "resolve into place" transition. */
export const smoothstep = (t: number) => {
  const x = clamp(t)
  return x * x * (3 - 2 * x)
}

/** Progress of `value` through the [from, to] window, clamped to 0..1. */
export const range = (value: number, from: number, to: number) =>
  clamp((value - from) / (to - from || 1))

/**
 * Frame-rate independent easing. A fixed `current += (target - current) * 0.13`
 * moves twice as fast on a 120Hz display; normalising by delta keeps the same
 * feel on every panel.
 */
export const damp = (current: number, target: number, lambda: number, delta: number) =>
  current + (target - current) * (1 - Math.exp(-lambda * (delta / 16.67)))
