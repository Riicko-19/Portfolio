export interface NavLink {
  index: string
  label: string
  href: string
}

export interface Project {
  id: string
  /** Squad-sheet shirt number + position, e.g. "10 · CAPTAIN". */
  badge: string
  /** Longer badge shown inside the open panel, e.g. "10 · ST · CAPTAIN · 2025". */
  panelBadge: string
  name: string
  /** One-line role shown on the pitch card. */
  role: string
  /** Angle in degrees around the formation circle. */
  angle: number
  featured?: boolean
  summary: string
  bullets: string[]
  stack: string[]
  award?: string
  repo?: { label: string; href: string; primary?: boolean }
}

export interface AttributeGroup {
  index: string
  title: string
  caption: string
  skills: { name: string; rating: number }[]
}

export interface Fixture {
  years: string
  title: string
  detail: string
  result: { kind: 'live' | 'score' | 'outline' | 'note'; label: string }
}

export interface Trophy {
  kind: 'headline' | 'certs'
  /** headline */
  score?: string
  title?: string
  detail?: string
  highlight?: boolean
  /** certs */
  issuer?: string
  items?: string[]
}

export interface ContactTile {
  label: string
  value: string
  href: string
  external?: boolean
  primary?: boolean
}
