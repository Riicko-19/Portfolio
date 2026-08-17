/**
 * The pinned hero → squad scene, as data.
 *
 * Every element the choreography drives registers itself here. Keeping the
 * registry outside React means the per-frame director can read and write the
 * DOM directly without a single re-render, while components stay declarative.
 */

export interface RingNode {
  el: HTMLElement
  /** Position around the formation circle, in radians. */
  angle: number
}

export interface StageRegistry {
  /** The tall section whose scroll range drives the whole sequence. */
  scene: HTMLElement | null
  /** The square area the formation is laid out inside. */
  stage: HTMLElement | null
  hero: HTMLElement | null
  squad: HTMLElement | null
  /** The fixed wrapper holding the Rive character. */
  character: HTMLElement | null
  nodes: RingNode[]
  /** 0..1 progress through the pinned scene, published for other consumers. */
  progress: number
  /** Frames the director has drawn. Zero means the choreography never started. */
  frames: number
}

export const stage: StageRegistry = {
  scene: null,
  stage: null,
  hero: null,
  squad: null,
  character: null,
  nodes: [],
  progress: 0,
  frames: 0,
}

export function registerRingNode(el: HTMLElement | null, angleDeg: number): void {
  if (!el) return
  const angle = (angleDeg * Math.PI) / 180
  const existing = stage.nodes.find((n) => n.el === el)
  if (existing) existing.angle = angle
  else stage.nodes.push({ el, angle })
}

export function unregisterRingNode(el: HTMLElement | null): void {
  if (!el) return
  const i = stage.nodes.findIndex((n) => n.el === el)
  if (i >= 0) stage.nodes.splice(i, 1)
}
